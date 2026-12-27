import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { filter, Observable, Subscription, switchMap } from 'rxjs';
import { TYPE_FACET } from 'src/app/progress/utils/order';
import {
  Facet,
  Order,
} from 'src/app/shared/components/lists/list-tools.component';
import { Tab } from 'src/app/shared/components/tabs/tabs.component';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { NoticeService } from 'src/app/shared/services/notice.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { KeepsChanges } from 'src/app/shared/utils/keeps-changes';
import { ClassInput, Student, TaughtClass } from '../../models/class.dto';
import { ClassesService } from '../../services/classes.service';
import { describeClass } from '../../utils/courses';
import { ClassFormComponent } from '../class-form/class-form.component';

type Given = TaughtClass['activities'][number];

const TABS: Record<string, { name: string; icon: string }> = {
  students: { name: 'Alumnes', icon: 'groups' },
  activities: { name: 'Activitats', icon: 'edit_note' },
  games: { name: 'Partides', icon: 'group_work' },
  results: { name: 'Resultats', icon: 'bar_chart' },
  report: { name: 'Informe', icon: 'assignment' },
  settings: { name: 'Configuració', icon: 'settings' },
};

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-taught-class',
  templateUrl: './taught-class.component.html',
})
export class TaughtClassComponent
  extends KeepsChanges
  implements OnDestroy, OnInit {
  @ViewChild(ClassFormComponent) private settings?: ClassFormComponent;
  data: TaughtClass | null = null;
  error = '';
  activitiesError = '';
  settingsError = '';
  /** Only when the browser does not let copy it. */
  link = '';
  tab = 'students';
  busy = false;
  choosing = false;
  chosen: string[] = [];
  readonly describe = describeClass;
  readonly studentTexts = ({ alias }: Student) => [alias];
  readonly studentOrders: Order<Student>[] = [
    {
      id: 'alias',
      name: 'Àlies (A-Z)',
      compare: (a, b) => a.alias.localeCompare(b.alias, 'ca'),
    },
    {
      id: 'worst',
      name: 'Menys encerts primer',
      compare: (a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0),
    },
    {
      id: 'joined',
      name: 'Últims que hi han entrat',
      compare: (a, b) => b.joined.localeCompare(a.joined),
    },
  ];
  readonly activityTexts = ({ title }: Given) => [title];
  readonly activityFacets: Facet<Given>[] = [
    TYPE_FACET,
    {
      name: 'gradable',
      label: 'Puntuació',
      values: ({ gradable }) => [gradable ? 'Puntuable' : 'No puntuable'],
    },
  ];
  readonly activityOrders: Order<Given>[] = [
    {
      id: 'assigned',
      name: 'Últimes assignades',
      compare: (a, b) => (b.assigned ?? '').localeCompare(a.assigned ?? ''),
    },
    {
      id: 'title',
      name: 'Títol (A-Z)',
      compare: (a, b) => a.title.localeCompare(b.title, 'ca'),
    },
    {
      id: 'worst',
      name: 'Menys encerts primer',
      compare: (a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0),
    },
  ];
  private id = '';
  private address?: Subscription;
  private deleted = false;

  constructor(
    private classesService: ClassesService,
    private sharedService: SharedService,
    private confirmService: ConfirmService,
    private notice: NoticeService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    super();
  }

  get changed(): boolean {
    return !this.deleted && !!this.settings?.changed;
  }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.address = this.route.queryParamMap.subscribe((params) => {
      const wanted = params.get('tab') ?? '';
      this.tab = wanted in TABS ? wanted : 'students';
    });
    this.load();
  }

  ngOnDestroy(): void {
    this.address?.unsubscribe();
  }

  get tabs(): Tab[] {
    return Object.entries(TABS).map(([id, { name, icon }]) => ({
      name,
      icon,
      path: `/classes/${this.id}/results`,
      query: { tab: id },
      active: id === this.tab,
    }));
  }

  async copy(): Promise<void> {
    const { origin } = window.location;
    const link = `${origin}/classes?code=${this.data?.code}`;
    try {
      await navigator.clipboard.writeText(link);
      this.notice.say("S'ha copiat l'enllaç.");
    } catch {
      // Some browsers do not let it.
      this.link = link;
    }
  }

  setActivities(activities: string[]): void {
    this.activitiesError = '';
    this.busy = true;
    this.classesService.setActivities(this.id, activities).subscribe({
      next: () => {
        this.busy = false;
        this.choosing = false;
        this.notice.say("S'han desat les activitats de la classe.");
        this.load();
      },
      error: (error) => {
        this.busy = false;
        this.activitiesError = this.sharedService.errorMessage(error);
      },
    });
  }

  removeStudent({ user, alias }: Student): void {
    this.ask(
      `Vols treure ${alias} de la classe?`,
      'Deixaràs de veure els seus resultats. Amb el codi hi podria tornar a entrar.',
      'Treure',
      this.classesService.removeStudent(this.id, user)
    ).subscribe({
      next: () => {
        this.notice.say(`${alias} ja no és a la classe.`);
        this.load();
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  setGradable(activity: Given): void {
    const gradable = !activity.gradable;
    const all = this.data!.activities;
    const counted = all.filter((other) =>
      other === activity ? gradable : other.gradable
    );
    const ids = (list: Given[]) => list.map((other) => other.activity);
    this.busy = true;
    this.classesService
      .setActivities(this.id, ids(all), ids(counted))
      .subscribe({
        next: () => {
          this.busy = false;
          activity.gradable = gradable;
          this.notice.say(
            `«${activity.title}» ${gradable ? 'ja' : 'ja no'} compta per a la nota.`
          );
        },
        error: (error) => {
          this.busy = false;
          this.notice.fail(this.sharedService.errorMessage(error));
          // The box goes back to what is saved.
          this.load();
        },
      });
  }

  save(input: ClassInput): void {
    this.settingsError = '';
    this.busy = true;
    this.classesService.update(this.id, input).subscribe({
      next: () => {
        this.busy = false;
        this.data = { ...this.data!, ...input };
        this.notice.say("S'ha desat la configuració.");
      },
      error: (error) => {
        this.busy = false;
        this.settingsError = this.sharedService.errorMessage(error);
      },
    });
  }

  remove(): void {
    this.ask(
      `Vols esborrar «${this.data?.name}»?`,
      'No es pot desfer. Els alumnes conserven el seu progrés i les activitats no s’esborren.',
      'Esborrar',
      this.classesService.delete(this.id)
    ).subscribe({
      next: () => {
        this.deleted = true;
        this.notice.say("S'ha esborrat la classe.");
        this.router.navigate(['/classes/teaching']);
      },
      error: (error) =>
        (this.settingsError = this.sharedService.errorMessage(error)),
    });
  }

  private ask(
    title: string,
    text: string,
    yes: string,
    action: Observable<void>
  ): Observable<void> {
    return this.confirmService.ask({ title, text, yes, no: 'Cancel·lar' }).pipe(
      filter((sure) => sure),
      switchMap(() => action)
    );
  }

  private load(): void {
    this.error = '';
    this.classesService.asTeacher(this.id).subscribe({
      next: (data) => {
        this.data = data;
        this.chosen = data.activities.map(({ activity }) => activity);
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }
}
