import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, CanDeactivateFn, Router } from '@angular/router';
import { finalize, Observable, of, Subscription } from 'rxjs';
import {
  Question_ActivityBestOption,
  QuestionResponse,
} from '../../../activity-best-option/models/ActivityBestOption.dto';
import {
  ActivityType,
  CommonData,
  Font,
  SupportedLanguages,
} from 'src/app/activities-shared/models/Activity.dto';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import { EditCommonComponent } from 'src/app/activities-shared/components/edit-common/edit-common.component';
import { EditFontComponent } from 'src/app/activities-shared/components/font-editor/edit-font.component';
import { EditorComponent } from 'src/app/activities-shared/components/text-editor/editor.component';
import { MarkedText } from 'src/app/activities-shared/components/text-editor/question-marks';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedService } from 'src/app/shared/services/shared.service';

/** The address of the editor has this instead of an id. */
const NEW = 'new';

const newActivity = () => ({
  type: ActivityType.BEST_OPTION,
  title: '',
  task: '',
  language: SupportedLanguages.CA,
  scores: { scorePerQuestion: 1, timeToComplete: 0 },
  font: { display: false, author: '', year: null, work: '', reference: '' },
  keywords: [],
  text: '',
  questions: [],
});

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-best-option',
  templateUrl: './edit-best-option.component.html',
  styleUrls: ['./edit-best-option.component.sass'],
})
export class EditBestOptionComponent implements OnInit, OnDestroy {
  @ViewChild(EditCommonComponent) commonEditor?: EditCommonComponent;
  @ViewChild(EditFontComponent) fontEditor?: EditFontComponent;
  @ViewChild(EditorComponent) textEditor?: EditorComponent;

  /** As it was opened, without an id until it is created. The changes are in the fields below. */
  activity?: any;
  common!: CommonData;
  font!: Font;
  keywords: string[] = [];
  questions: Question_ActivityBestOption[] = [];
  marked: MarkedText = { text: '', marks: [] };

  openingError = '';
  saveError = '';
  saved = false;
  saving = false;
  changed = false;

  /** The last question added, to say where its options are. */
  added = '';

  private lastSaved = '';
  /** Numbers are not used again: undo can bring back an old mark. */
  private lastNumber = 0;
  private address = '';
  private subscription$?: Subscription;

  constructor(
    private activitiesSharedService: ActivitiesSharedService,
    private activatedRoute: ActivatedRoute,
    private confirmService: ConfirmService,
    private sharedService: SharedService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.paramMap.get('id') || '';
    if (id === NEW) {
      this.openNew();
      return;
    }
    this.subscription$ = this.activitiesSharedService
      .getActivityById(id)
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
    this.open(newActivity());
  }

  private open(activity: any): void {
    // The address can have the id of an activity of another type.
    if (activity.type !== ActivityType.BEST_OPTION) {
      this.openingError = 'Aquesta activitat no es pot editar.';
      return;
    }
    const { title, task, language, scores, font, keywords } = activity;
    this.common = { title, task, language, scores };
    this.font = font;
    this.keywords = keywords || [];
    this.questions = [...(activity.questions || [])].sort(
      (a, b) => a.position - b.position
    );
    this.lastNumber = Math.max(
      0,
      ...this.questions.map(({ id }) => parseInt(id, 10) || 0)
    );
    this.marked = { text: activity.text, marks: this.questions };
    this.lastSaved = this.content();
    this.activity = activity;
  }

  /** The editor writes the same text in its own way: that is not a change. */
  textLoaded(marked: MarkedText): void {
    this.marked = marked;
    // The editor can take a while, and something can be written meanwhile.
    if (!this.changed) this.lastSaved = this.content();
  }

  textResponse(marked: MarkedText): void {
    this.marked = marked;
    this.update();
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

  questionResponse({ question, deleted }: QuestionResponse): void {
    if (deleted) {
      this.questions = this.questions.filter(({ id }) => id !== question.id);
      this.textEditor?.removeMark(question.id);
    } else {
      this.questions = this.questions.map((current) =>
        current.id === question.id ? question : current
      );
    }
    this.update();
  }

  addQuestion(): void {
    const id = String(++this.lastNumber);
    this.questions = [
      ...this.questions,
      {
        id,
        position: 0,
        options: [
          { index: 1, text: '', correct: true },
          { index: 2, text: '', correct: false },
        ],
      },
    ];
    this.textEditor?.addMark(id);
    this.added = id;
  }

  putInText(id: string): void {
    this.textEditor?.addMark(id);
  }

  isInText(id: string): boolean {
    return this.marked.marks.some((mark) => mark.id === id);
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
    const { type, _id } = this.activity;
    const request = _id
      ? this.activitiesSharedService.updateActivity(type, _id, JSON.parse(sent))
      : this.activitiesSharedService.createActivity(type, JSON.parse(sent));
    request
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: (response) => {
          if (!_id) this.created(response.activity._id);
          this.saveError = '';
          this.added = '';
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
    this.activity = { ...this.activity, _id: id };
    this.address = `/activity/${this.activity.type}/edit/${id}`;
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

  private update(): void {
    this.changed = this.content() !== this.lastSaved;
    this.saved = false;
    this.saveError = '';
  }

  /** What is sent to the server. */
  private content(): string {
    const place = (id: string) =>
      this.marked.marks.findIndex((mark) => mark.id === id);
    const { title, task, language, scores } = this.common;
    const { display, author, year, work, reference } = this.font;
    return JSON.stringify({
      title,
      task,
      language,
      scores: {
        scorePerQuestion: scores.scorePerQuestion,
        timeToComplete: scores.timeToComplete,
      },
      font: { display: display && !!author, author, year, work, reference },
      keywords: this.keywords,
      text: this.marked.text,
      questions: [...this.questions]
        .sort((a, b) => place(a.id) - place(b.id))
        .map(({ id, options }) => ({
          id,
          position: this.marked.marks[place(id)]?.position,
          options: options.map(({ text, correct }, index) => ({
            text,
            correct,
            index: index + 1,
          })),
        })),
    });
  }

  private hasWords(): boolean {
    const page = new DOMParser().parseFromString(this.marked.text, 'text/html');
    return !!page.body.textContent?.trim();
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
    if (!this.hasWords()) return "No s'ha desat: cal escriure el text base.";
    if (!this.questions.length) {
      return "No s'ha desat: cal almenys una qüestió.";
    }
    for (const { id, options } of this.questions) {
      const where = `No s'ha desat: la qüestió ${id}`;
      if (!this.isInText(id)) return `${where} ja no és al text.`;
      if (options.some(({ text }) => !text)) {
        return `${where} té una opció sense text.`;
      }
      if (!options.some(({ correct }) => correct)) {
        return `${where} no té cap opció certa.`;
      }
    }
    return '';
  }
}

export const askBeforeLeaving: CanDeactivateFn<EditBestOptionComponent> = (
  component,
  _route,
  _state,
  next
) => component.canLeave(next?.url);
