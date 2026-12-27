import {
  Directive,
  HostListener,
  inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, CanDeactivateFn, Router } from '@angular/router';
import { finalize, Observable, of, Subscription } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import {
  ActivityConstructor,
  ActivityType,
  CommonData,
  Font,
  SupportedLanguages,
  Visibility,
} from '../../models/Activity.dto';
import { ActivitiesSharedService } from '../../services/activities-shared.service';
import { EditActivityComponent } from './edit-activity.component';

/** The address of the editor has this instead of an id. */
const NEW = 'new';

type Opened<T> = T & { type: ActivityType };

/** Its type puts the answers, and the API the author and the dates. */
const newActivity = (type: ActivityType) => ({
  _id: '',
  type,
  title: '',
  task: '',
  language: SupportedLanguages.CA,
  level: '',
  variety: '',
  scores: { scorePerQuestion: 1, timeToComplete: 0 },
  font: { display: false, author: '', year: null, work: '', reference: '' },
  keywords: [],
  text: '',
});

/** What is the same for all the types: opening, saving and leaving. */
@Directive()
export abstract class ActivityEditor<T extends ActivityConstructor = ActivityConstructor>
  implements OnInit, OnDestroy {
  @ViewChild(EditActivityComponent) private page?: EditActivityComponent;

  /** As it was opened, without an id until it is created. The changes are in the fields below. */
  activity?: Opened<T>;
  common!: CommonData;
  font!: Font;
  keywords: string[] = [];
  visibility = Visibility.PUBLIC;

  openingError = '';
  /** Where to play it, when it is of somebody else. */
  play = '';
  saveError = '';
  saved = false;
  saving = false;
  changed = false;

  private lastSaved = '';
  private address = '';
  private subscription$?: Subscription;

  private activitiesSharedService = inject(ActivitiesSharedService);
  private activatedRoute = inject(ActivatedRoute);
  private confirmService = inject(ConfirmService);
  private sharedService = inject(SharedService);
  private authService = inject(AuthService);
  private router = inject(Router);

  protected abstract readonly type: ActivityType;
  /** How many answers it has. */
  abstract get count(): number;
  /** Takes the text and the answers of the activity. */
  protected abstract openText(activity: T): void;
  /** The text and the answers, as they are sent. */
  protected abstract textContent(): object;
  /** Why the text and the answers can not be saved, or an empty text. */
  protected abstract textProblem(): string;
  protected afterSaving(): void {}

  get commonEditor() {
    return this.page?.commonEditor;
  }

  get fontEditor() {
    return this.page?.fontEditor;
  }

  get isNew(): boolean {
    return !!this.activity && !this.activity._id;
  }

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.paramMap.get('id') || '';
    if (id === NEW) {
      this.openNew();
      return;
    }
    this.subscription$ = this.activitiesSharedService
      .getSolutions<Opened<T>>(id)
      .subscribe({
        next: (activity) => this.open(activity),
        error: (error) => {
          this.openingError = this.activitiesSharedService.openingError(error);
        },
      });
  }

  ngOnDestroy(): void {
    this.subscription$?.unsubscribe();
  }

  private openNew(): void {
    // The server is not asked until saving, when it would be too late.
    if (!this.authService.getToken()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url },
      });
      return;
    }
    this.open(newActivity(this.type) as unknown as Opened<T>);
  }

  private open(
    activity: Opened<T> & {
      keywords?: string[];
      author?: string;
      visibility?: Visibility;
      level?: string;
      variety?: string;
    }
  ): void {
    // The address can have the id of an activity of another type.
    if (activity.type !== this.type) {
      this.openingError = 'Aquesta activitat no es pot editar.';
      return;
    }
    // The server would not let save it.
    if (activity._id && activity.author !== this.authService.getUser().userId) {
      this.openingError =
        'Aquesta activitat no és teva i no la pots canviar.';
      this.play = `/activity/${this.type}/play/${activity._id}`;
      return;
    }
    const { title, task, language, scores, font, keywords } = activity;
    const { level = '', variety = '' } = activity;
    this.common = { title, task, language, level, variety, scores };
    this.font = font ?? newActivity(this.type).font;
    this.keywords = keywords || [];
    this.visibility = activity.visibility || Visibility.PUBLIC;
    this.openText(activity);
    this.lastSaved = this.content();
    this.activity = activity;
  }

  /** The text editor writes the same text in its own way: that is not a change. */
  protected textOpened(): void {
    // It can take a while, and something can be written meanwhile.
    if (!this.changed) this.lastSaved = this.content();
  }

  commonResponse(common: CommonData): void {
    this.common = common;
    this.update();
  }

  fontResponse(font: Font): void {
    this.font = font;
    this.update();
  }

  keywordsResponse(keywords: string[]): void {
    this.keywords = keywords;
    this.update();
  }

  setVisibility(visibility: Visibility): void {
    this.visibility = visibility;
    this.update();
  }

  save(): void {
    if (this.saving) return;
    this.saved = false;
    this.saveError = this.problem();
    if (this.saveError) return;

    const sent = this.content();
    this.saving = true;
    // Without an answer there is no session: the login page is asked for.
    this.saveError = "La sessió s'ha acabat i els canvis no s'han desat.";
    const { type, _id } = this.activity!;
    const request = _id
      ? this.activitiesSharedService.updateActivity(type, _id, JSON.parse(sent))
      : this.activitiesSharedService.createActivity(type, JSON.parse(sent));
    request
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (response) => {
          if (!_id) this.created(response.activity._id);
          this.saveError = '';
          this.afterSaving();
          this.lastSaved = sent;
          this.changed = this.content() !== sent;
          this.saved = !this.changed;
        },
        error: (error) => {
          this.saveError = this.sharedService.errorMessage(error);
        },
      });
  }

  /** From now on it is changed, also after loading the page again. */
  private created(id: string): void {
    this.activity = { ...this.activity!, _id: id };
    this.address = `/activity/${this.type}/edit/${id}`;
    // The route is the same, so this editor stays open.
    this.router.navigateByUrl(this.address, { replaceUrl: true });
  }

  canLeave(next = ''): Observable<boolean> {
    if (!this.changed || (next && next === this.address)) return of(true);
    return this.confirmService.ask({
      title: 'Vols sortir sense desar?',
      text: "Has fet canvis en aquesta activitat i es perdran.",
      yes: 'Sortir sense desar',
      no: 'Continuar editant',
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  askBeforeClosing(event: Event): void {
    if (this.changed) event.preventDefault();
  }

  protected update(): void {
    this.changed = this.content() !== this.lastSaved;
    this.saved = false;
    this.saveError = '';
  }

  /** What is sent to the server. */
  private content(): string {
    const { title, task, language, level, variety, scores } = this.common;
    const { display, author, year, work, reference } = this.font;
    return JSON.stringify({
      title,
      task,
      language,
      level,
      variety,
      scores: {
        scorePerQuestion: scores.scorePerQuestion,
        timeToComplete: scores.timeToComplete,
      },
      font: { display: display && !!author, author, year, work, reference },
      keywords: this.keywords,
      visibility: this.visibility,
      ...this.textContent(),
    });
  }

  /** Why it can not be saved, or an empty text. */
  private problem(): string {
    for (const [form, name] of [
      [this.commonEditor?.commonForm, 'les dades principals'],
      [this.fontEditor?.fontForm, 'la font'],
    ] as const) {
      if (form?.invalid) {
        form.markAllAsTouched();
        return `No s'ha desat: hi ha algun camp per corregir a ${name}.`;
      }
    }
    const problem = this.textProblem();
    return problem && `No s'ha desat: ${problem}`;
  }
}

export const askBeforeLeaving: CanDeactivateFn<ActivityEditor> = (
  component,
  _route,
  _state,
  next
) => component.canLeave(next?.url);
