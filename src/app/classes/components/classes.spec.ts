import { TestBed } from '@angular/core/testing';
import {
  ActivatedRoute,
  convertToParamMap,
  ParamMap,
  Router,
} from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject, of, throwError } from 'rxjs';
import { ActivitiesGlobalService } from 'src/app/activities-global/services/activities-global.service';
import {
  MOCK_PROGRESS,
  MOCK_STUDENTS,
} from 'src/app/progress/mocks/progress.mock';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { ClassesModule } from '../classes.module';
import { ClassReport, TaughtClass } from '../models/class.dto';
import { ClassesService } from '../services/classes.service';
import { reportCsv } from '../utils/report-csv';
import { AttendedClassComponent } from './attended-class/attended-class.component';
import { ClassStudentComponent } from './class-student/class-student.component';
import { ClassesListComponent } from './classes-list/classes-list.component';
import { TaughtClassComponent } from './taught-class/taught-class.component';

describe('classes > components', () => {
  const LIST = {
    teaching: [
      {
        _id: 'c1',
        name: '3r B',
        subject: 'Català',
        course: '2026-2027',
        country: 'ES',
        code: 'K7M2QX',
        members: 1,
        activities: 2,
      },
    ],
    attending: [{ _id: 'c2', name: 'Lectura', teacher: 'ona', activities: 1 }],
  };
  const ACTIVITY = {
    activity: 'a1',
    title: 'Els animals',
    type: 'best_option',
    played: 2,
  };
  const TAUGHT: TaughtClass = {
    ...MOCK_STUDENTS,
    _id: 'c1',
    name: '3r B',
    code: 'K7M2QX',
    activities: [
      {
        ...ACTIVITY,
        people: 1,
        accuracy: 60,
        assigned: '2026-12-02T10:00:00.000Z',
        gradable: false,
        lastPlayed: '2026-12-22T10:00:00.000Z',
      },
    ],
    students: [
      {
        user: 'u1',
        alias: 'pau',
        joined: '2026-12-01T10:00:00.000Z',
        played: 2,
        accuracy: 60,
        done: 1,
        lastPlayed: '2026-12-22T10:00:00.000Z',
      },
    ],
  };
  const REPORT: ClassReport = {
    _id: 'c1',
    name: '3r B',
    subject: 'Català',
    course: '2026-2027',
    country: 'ES',
    teacher: 'ona',
    generated: '2026-12-27T10:00:00.000Z',
    items: [
      {
        kind: 'activity',
        id: 'a1',
        title: '=Els animals',
        type: 'best_option',
        gradable: true,
        assigned: '2026-12-02T10:00:00.000Z',
        pending: false,
        done: 1,
        average: 7.5,
        lastPlayed: '2026-12-22T10:00:00.000Z',
        results: [{ user: 'u1', grade: 7.5, times: 1, lastPlayed: null }],
      },
      {
        kind: 'game',
        id: 'ABC234',
        title: 'Repàs',
        type: 'best_option',
        gradable: false,
        assigned: null,
        pending: true,
        done: 0,
        average: null,
        lastPlayed: null,
        results: [{ user: 'u1', grade: null, times: 0, lastPlayed: null }],
      },
    ],
    students: [
      {
        user: 'u1',
        alias: 'pau',
        joined: '2026-12-01T10:00:00.000Z',
        done: 1,
        grade: 7.5,
        averageOfDone: 7.5,
      },
    ],
    counted: 1,
    average: 7.5,
  };
  let query: BehaviorSubject<ParamMap>;
  let service: jasmine.SpyObj<ClassesService>;
  let confirm: jasmine.SpyObj<ConfirmService>;
  let navigate: jasmine.Spy;
  const page = (component: any) => {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const text = () => {
      fixture.detectChanges();
      return element.textContent!.replace(/\s+/g, ' ');
    };
    const write = (id: string, value: string) => {
      const input = element.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      input.form!.dispatchEvent(new Event('submit', { cancelable: true }));
    };
    const press = (name: string) =>
      Array.from(element.querySelectorAll('button'))
        .find(
          (button) =>
            (button.getAttribute('aria-label') ?? button.textContent)!.trim() ===
            name
        )!
        .click();
    return { fixture, element, text, write, press };
  };

  beforeEach(() => {
    service = jasmine.createSpyObj('ClassesService', {
      list: of(LIST),
      create: of({ _id: 'c3', name: 'Nova' }),
      join: of({ _id: 'c4', name: 'Altra' }),
      asStudent: of({
        _id: 'c2',
        name: 'Lectura',
        teacher: 'ona',
        activities: [
          { ...ACTIVITY, last: 80 },
          { ...ACTIVITY, activity: 'a2', played: 0, last: null },
        ],
      }),
      asTeacher: of(TAUGHT),
      student: of({ ...MOCK_PROGRESS, alias: 'pau', className: '3r B' }),
      games: of([
        {
          code: 'ABC234',
          title: 'Repàs',
          activityTitle: 'Els animals',
          start: '2020-01-01T10:00:00.000Z',
          maxTime: 0,
          closed: false,
        },
        {
          code: 'ABC235',
          title: 'La vella',
          activityTitle: 'Els animals',
          start: '2020-01-01T10:00:00.000Z',
          maxTime: 60,
          closed: false,
        },
        {
          code: 'ABC236',
          title: 'La propera',
          activityTitle: 'Els animals',
          start: '2120-01-01T10:00:00.000Z',
          maxTime: 60,
          closed: false,
        },
      ]),
      leave: of(undefined),
      update: of(undefined),
      report: of(REPORT),
      setGameGradable: of(undefined),
      setActivities: of(undefined),
      removeStudent: of(undefined),
      delete: of(undefined),
    });
    query = new BehaviorSubject(convertToParamMap({}));
    confirm = jasmine.createSpyObj('ConfirmService', { ask: of(true) });
    TestBed.configureTestingModule({
      imports: [ClassesModule, RouterTestingModule],
      providers: [
        { provide: ClassesService, useValue: service },
        { provide: ConfirmService, useValue: confirm },
        {
          provide: ActivitiesGlobalService,
          useValue: {
            getActivitiesToTeach: () =>
              of([
                { _id: 'a2', title: 'Pronoms fèbles', type: 'select_text', language: 'ca' },
                { _id: 'a1', title: 'Els animals', type: 'best_option', language: 'ca' },
              ]),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            queryParamMap: query,
            snapshot: {
              data: {},
              paramMap: convertToParamMap({ id: 'c1', student: 'u1' }),
              queryParamMap: convertToParamMap({ code: 'AAA222' }),
            },
          },
        },
      ],
    });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  it('should list the classes, and join one with a code', () => {
    const { element, text, write } = page(ClassesListComponent);
    expect(text()).not.toContain('Codi K7M2QX');
    expect(text()).toContain('La porta ona · 1 activitat');
    const code = element.querySelector<HTMLInputElement>('#classCode')!;
    expect(code.value).toBe('AAA222');
    write('classCode', 'ABC10');
    expect(text()).toContain('El codi té 6 lletres');
    expect(service.join).not.toHaveBeenCalled();
    write('classCode', 'k7m 2qx');
    expect(service.join).toHaveBeenCalledOnceWith('k7m2qx');
    expect(navigate).toHaveBeenCalledOnceWith(['/classes', 'c4']);
  });

  it('should say why it cannot join', () => {
    service.join.and.returnValue(
      throwError(() => ({ status: 404, message: 'Class not found' }))
    );
    const { text, write } = page(ClassesListComponent);
    write('classCode', 'K7M2QX');
    expect(text()).toContain('No hem trobat la classe');
  });

  it('should list those that I teach and create another one', () => {
    TestBed.inject(ActivatedRoute).snapshot.data = { teaching: true };
    const { text, write } = page(ClassesListComponent);
    expect(text()).toContain('Codi K7M2QX · 1 alumne · 2 activitats');
    expect(text()).toContain('Català · curs 2026-2027 · Espanya');
    expect(text()).not.toContain('La porta ona');
    write('className', ' ');
    expect(text()).toContain('Posa-hi un nom');
    write('className', ' Nova ');
    expect(service.create).toHaveBeenCalledOnceWith({
      name: 'Nova',
      subject: '',
      course: jasmine.stringMatching(/^\d{4}-\d{4}$/) as any,
      country: 'ES',
    });
    expect(navigate).toHaveBeenCalledOnceWith(['/classes', 'c3', 'results']);
  });

  it('should show to a student what there is to do', () => {
    const { text, press } = page(AttendedClassComponent);
    expect(text()).toContain('Has fet 1 de 2 activitats');
    expect(text()).toContain("✓ feta, última vegada 80 % d'encerts");
    expect(text()).toContain('○ pendent');
    confirm.ask.and.returnValue(of(false));
    press('Sortir de la classe');
    expect(service.leave).not.toHaveBeenCalled();
    confirm.ask.and.returnValue(of(true));
    press('Sortir de la classe');
    expect(service.leave).toHaveBeenCalledOnceWith('c1');
    expect(navigate).toHaveBeenCalledOnceWith(['/classes']);
  });

  const tab = (name: string) => query.next(convertToParamMap({ tab: name }));

  it('should show to the teacher how the class goes', () => {
    const { text, press, write } = page(TaughtClassComponent);
    expect(text()).toContain('K7M2QX');
    expect(text()).toContain('pau 1/12/2026 1 / 1 2 22/12/2026 60 %');
    press('Treure pau');
    expect(service.removeStudent).toHaveBeenCalledOnceWith('c1', 'u1');
    tab('results');
    expect(text()).toContain("On s'encalla la classe");
    tab('settings');
    text();
    write('className', '3r C');
    expect(service.update).toHaveBeenCalledOnceWith('c1', {
      name: '3r C',
      subject: '',
      course: '',
      country: '',
    });
    expect(text()).toContain('3r C');
    press('Esborrar la classe');
    expect(service.delete).toHaveBeenCalledOnceWith('c1');
  });

  it('should keep what is written in the settings until it is saved', () => {
    const { element, fixture, text } = page(TaughtClassComponent);
    const instance = fixture.componentInstance as TaughtClassComponent;
    const input = element.querySelector<HTMLInputElement>('#className')!;
    expect(instance.changed).toBe(false);
    input.value = '3r C';
    input.dispatchEvent(new Event('input'));
    expect(instance.changed).toBe(true);
    // Another tab, and the class arrives again.
    tab('students');
    instance.data = { ...instance.data! };
    text();
    expect(input.value).toBe('3r C');
    tab('settings');
    text();
    element
      .querySelector('app-class-form form')!
      .dispatchEvent(new Event('submit'));
    text();
    expect(instance.changed).toBe(false);
  });

  it('should choose what counts for the mark', () => {
    const { element, text } = page(TaughtClassComponent);
    tab('activities');
    expect(text()).toContain('2/12/2026 22/12/2026 1 / 1 2 60 %');
    const box = '[aria-label="Puntuable: Els animals"]';
    element.querySelector<HTMLElement>(box)!.click();
    expect(service.setActivities).toHaveBeenCalledOnceWith(
      'c1',
      ['a1'],
      ['a1']
    );
    tab('games');
    text();
    element
      .querySelector<HTMLElement>('[aria-label="Puntuable: Repàs"]')!
      .click();
    expect(service.setGameGradable).toHaveBeenCalledOnceWith('ABC234', true);
  });

  it('should show the marks, and apart what does not count', () => {
    const { element, text } = page(TaughtClassComponent);
    tab('report');
    expect(text()).toContain('Nota mitjana de la classe: 7.5 sobre 10');
    const part = (id: string) =>
      element
        .querySelector(`[aria-labelledby=${id}]`)!
        .textContent!.replace(/\s+/g, ' ');
    expect(part('counted')).toContain('pau des del 1/12/2026 7.5 1 / 1 7.5');
    expect(part('uncounted')).toContain('encara no ha acabat, no compta');
    expect(part('uncounted')).not.toContain('Nota');
  });

  it('should keep the report in a spreadsheet', () => {
    const rows = reportCsv(REPORT).split('\r\n');
    expect(rows[0]).toBe('\ufeff"Classe";"3r B"');
    expect(rows).toContain('"pau";"1/12/2026";7,5;7,5');
    expect(rows.indexOf('"NO PUNTUABLES"')).toBeGreaterThan(
      rows.indexOf('"PUNTUABLES"')
    );
    // It could be run as a formula.
    expect(rows.join()).toContain(`"'=Els animals"`);
  });

  it('should show the games of the class', () => {
    const student = page(AttendedClassComponent);
    expect(student.text()).toContain('Els animals · ja ha començat');
    expect(student.text()).toContain('Els animals · acabada, del 1/1/2020');
    expect(student.text()).toContain('Els animals · comença el 1/1/2120');
    const links = Array.from(
      student.element.querySelectorAll('a[href^="/games/"]')
    ).map((link) => [link.getAttribute('href'), link.textContent!.trim()]);
    expect(links).toEqual([
      ['/games/join/ABC236', 'Entrar'],
      ['/games/join/ABC234', 'Entrar'],
      ['/games/join/ABC235', 'Resultats'],
    ]);
    const teacher = page(TaughtClassComponent);
    tab('games');
    teacher.text();
    expect(
      teacher.element.querySelector('a[href="/games/create?class=c1"]')
    ).not.toBeNull();
  });

  it('should choose the activities of the class', () => {
    const { element, text, press } = page(TaughtClassComponent);
    tab('activities');
    text();
    press('Triar activitats');
    expect(text()).toContain('1 triades');
    const boxes = () =>
      Array.from(
        element.querySelectorAll<HTMLInputElement>(
          'app-class-activities li input'
        )
      );
    // Those that are already in the class go first.
    expect(boxes().map(({ checked }) => checked)).toEqual([true, false]);
    boxes()[1].click();
    press('Desar');
    expect(service.setActivities).toHaveBeenCalledOnceWith('c1', ['a1', 'a2']);
  });

  it('should show each student', () => {
    const { text } = page(ClassStudentComponent);
    expect(service.student).toHaveBeenCalledOnceWith('c1', 'u1');
    expect(text()).toContain('pau');
    expect(text()).toContain('La resposta bona és gat, i va respondre «gos».');
  });
});
