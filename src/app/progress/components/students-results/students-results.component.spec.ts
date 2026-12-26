import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import {
  MOCK_STUDENTS,
  MOCK_STUDENTS_ACTIVITY,
  NO_TOTALS,
} from '../../mocks/progress.mock';
import { ClassesService } from 'src/app/classes/services/classes.service';
import { ProgressModule } from '../../progress.module';
import { ResultsService } from '../../services/results.service';
import { StudentsActivityComponent } from '../students-activity/students-activity.component';
import { StudentsResultsComponent } from './students-results.component';

describe('progress > components > the results of the students', () => {
  const service = jasmine.createSpyObj('ResultsService', [
    'ofStudents',
    'ofActivity',
  ]);
  const page = (component: any) => {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const text = () => element.textContent!.replace(/\s+/g, ' ');
    return { fixture, element, text };
  };

  beforeEach(() => {
    service.ofStudents.calls.reset();
    service.ofActivity.calls.reset();
    service.ofStudents.and.returnValue(of(MOCK_STUDENTS));
    service.ofActivity.and.returnValue(of(MOCK_STUDENTS_ACTIVITY));
    TestBed.configureTestingModule({
      imports: [ProgressModule, RouterTestingModule],
      providers: [
        { provide: ResultsService, useValue: service },
        {
          provide: ClassesService,
          useValue: {
            list: () =>
              of({ teaching: [{ _id: 'c1', name: '3r B', members: 1 }] }),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'a1' }),
              queryParamMap: convertToParamMap({}),
            },
          },
        },
      ],
    });
    spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
  });

  it('should show how they do and where they get stuck', () => {
    const { element, text } = page(StudentsResultsComponent);
    expect(service.ofStudents).toHaveBeenCalledOnceWith(90);
    expect(text()).toContain('3r B (1 alumne)');
    expect(
      element.querySelector('a[href="/classes/c1/results"]')
    ).not.toBeNull();
    expect(text()).toContain('Alumnes2');
    expect(text()).toContain('Temps mitjà1 min');
    const row = element.querySelector('app-question-table tbody tr')!;
    expect(row.textContent).toContain('gat');
    expect(row.textContent).toContain('«gos»');
    expect(row.textContent).toContain('25 %');
    expect(
      element.querySelector('a[href^="/progress/students/a1"]')
    ).not.toBeNull();
  });

  it('should ask again when the period changes', () => {
    const { fixture, element } = page(StudentsResultsComponent);
    const select = element.querySelector('select')!;
    expect(select.value).toBe('90');
    select.value = '30';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(service.ofStudents.calls.mostRecent().args).toEqual([30]);
  });

  it('should say when nobody has played', () => {
    service.ofStudents.and.returnValue(
      of({ ...MOCK_STUDENTS, totals: NO_TOTALS })
    );
    expect(page(StudentsResultsComponent).text()).toContain('Ningú ha acabat');
  });

  it('should show each question of an activity', () => {
    const { element, text } = page(StudentsActivityComponent);
    expect(service.ofActivity.calls.mostRecent().args).toEqual(['a1', 90]);
    expect(element.querySelector('h1')!.textContent).toContain('Els animals');
    expect(text()).toContain('«gos» × 3');
  });

  it('should say why they cannot be shown', () => {
    service.ofActivity.and.returnValue(throwError(() => new Error('no')));
    const { element } = page(StudentsActivityComponent);
    expect(element.querySelector('[role=alert]')).not.toBeNull();
  });
});
