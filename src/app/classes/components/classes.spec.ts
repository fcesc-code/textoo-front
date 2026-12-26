import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { ActivitiesGlobalService } from 'src/app/activities-global/services/activities-global.service';
import {
  MOCK_PROGRESS,
  MOCK_STUDENTS,
} from 'src/app/progress/mocks/progress.mock';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { ClassesModule } from '../classes.module';
import { TaughtClass } from '../models/class.dto';
import { ClassesService } from '../services/classes.service';
import { AttendedClassComponent } from './attended-class/attended-class.component';
import { ClassStudentComponent } from './class-student/class-student.component';
import { ClassesListComponent } from './classes-list/classes-list.component';
import { TaughtClassComponent } from './taught-class/taught-class.component';

describe('classes > components', () => {
  const LIST = {
    teaching: [
      { _id: 'c1', name: '3r B', code: 'K7M2QX', members: 1, activities: 2 },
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
    activities: [{ ...ACTIVITY, people: 1, accuracy: 60 }],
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
      rename: of(undefined),
      setActivities: of(undefined),
      removeStudent: of(undefined),
      delete: of(undefined),
    });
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
                { _id: 'a2', title: 'Pronoms fèbles', type: 'select_text' },
                { _id: 'a1', title: 'Els animals', type: 'best_option' },
              ]),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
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
    expect(text()).not.toContain('La porta ona');
    write('className', ' ');
    expect(text()).toContain('Posa-hi un nom');
    write('className', ' Nova ');
    expect(service.create).toHaveBeenCalledOnceWith('Nova');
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

  it('should show to the teacher how the class goes', () => {
    const { text, press, write } = page(TaughtClassComponent);
    expect(text()).toContain('K7M2QX');
    expect(text()).toContain('pau 1 / 1 2 22/12/2026 60 %');
    press('Treure pau');
    expect(service.removeStudent).toHaveBeenCalledOnceWith('c1', 'u1');
    write('className', '3r C');
    expect(service.rename).toHaveBeenCalledOnceWith('c1', '3r C');
    expect(text()).toContain('Nom desat.');
    press('Esborrar la classe');
    expect(service.delete).toHaveBeenCalledOnceWith('c1');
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
      ['/games/join/ABC234', 'Entrar'],
      ['/games/join/ABC235', 'Resultats'],
      ['/games/join/ABC236', 'Entrar'],
    ]);
    const teacher = page(TaughtClassComponent);
    expect(
      teacher.element.querySelector('a[href="/games/create?class=c1"]')
    ).not.toBeNull();
  });

  it('should choose the activities of the class', () => {
    const { element, text, press, write } = page(TaughtClassComponent);
    press('Triar activitats');
    expect(text()).toContain('1 triades');
    const boxes = () =>
      Array.from(
        element.querySelectorAll<HTMLInputElement>('input[type=checkbox]')
      );
    // Those that are already in the class go first.
    expect(boxes().map(({ checked }) => checked)).toEqual([true, false]);
    boxes()[1].click();
    write('activitySearch', 'febles');
    expect(service.setActivities).toHaveBeenCalledOnceWith('c1', ['a1', 'a2']);
  });

  it('should show each student', () => {
    const { text } = page(ClassStudentComponent);
    expect(service.student).toHaveBeenCalledOnceWith('c1', 'u1');
    expect(text()).toContain('pau');
    expect(text()).toContain('La resposta bona és gat, i va respondre «gos».');
  });
});
