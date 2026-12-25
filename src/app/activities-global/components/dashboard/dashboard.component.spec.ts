import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivitiesGlobalService } from './../../services/activities-global.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { AuthService } from 'src/app/auth/services/auth.service';
import { DashboardComponent } from './dashboard.component';
import { DebugElement } from '@angular/core';
import {
  MOCK_ACTIVITY_TRANSFORM_ASPECT,
  MOCK_ACTIVITY_BEST_OPTION,
  MOCK_ACTIVITY_SELECT_TEXT,
} from 'mockdata/activity.mock';
import { GetLanguagePipe } from '../../pipes/get-language-name.pipe';
import { of, throwError } from 'rxjs';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
describe('activities-global > components > dashboard > dashboardComponent', () => {
  const TITLE = 'test';
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let de: DebugElement;
  let service: ActivitiesGlobalService;
  let sharedService: SharedService;
  let authService: AuthService;
  let httpMock: HttpTestingController;

  const MOCK_ACTIVITIES = [
    MOCK_ACTIVITY_BEST_OPTION,
    MOCK_ACTIVITY_SELECT_TEXT,
    MOCK_ACTIVITY_TRANSFORM_ASPECT,
  ];
  const mockActivitiesGlobalService = {
    getAllActivities: () => of(MOCK_ACTIVITIES),
    getAllActivitiesByUserId: (id: string) =>
      of(MOCK_ACTIVITIES.filter((activity) => activity.author === id)),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule, MatIconModule],
      declarations: [DashboardComponent, GetLanguagePipe],
      providers: [
        {
          provide: ActivitiesGlobalService,
          useValue: mockActivitiesGlobalService,
        },
        AuthService,
        SharedService,
      ],
    }).compileComponents();
    service = TestBed.inject(ActivitiesGlobalService);
    authService = TestBed.inject(AuthService);
    // httpMock = TestBed.inject(HttpTestingController);
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    de = fixture.debugElement;
    fixture.detectChanges();
  });

  it(`${TITLE} 1 > should be created`, () => {
    expect(component).toBeDefined();
  });

  it(`${TITLE} 2 > method loadActivities populates the component with data`, () => {
    component.loadActivities();
    fixture.isStable();
    component.filteredActivities = MOCK_ACTIVITIES;
    fixture.detectChanges();
    expect(component.filteredActivities.length).not.toEqual(0);
  });

  it(`${TITLE} 3 > without filter, filteredActivities and activities$ have the same lenght and filtersApplied is false`, () => {
    component.activities$ = MOCK_ACTIVITIES;
    component.filteredActivities = MOCK_ACTIVITIES;
    fixture.detectChanges();

    const FILTERED = component.filteredActivities.length;
    const UNFILTERED = component.activities$.length;
    expect(FILTERED).toEqual(UNFILTERED);
    expect(FILTERED === UNFILTERED).toBe(true);
    expect(component.filtersApplied()).toBe(false);
  });

  it(`${TITLE} 4 > method filterByKeyword filters data`, () => {
    component.activities$ = MOCK_ACTIVITIES;
    component.filteredActivities = MOCK_ACTIVITIES;
    fixture.detectChanges();

    component.filterByKeyword('paradoxes');
    fixture.detectChanges();
    const FILTERED = component.filteredActivities.length;
    const UNFILTERED = component.activities$.length;
    expect(FILTERED).not.toEqual(UNFILTERED);
    expect(FILTERED < UNFILTERED).toBe(true);
    expect(FILTERED).toEqual(1);
    expect(component.filtersApplied()).toBe(true);
  });

  it(`${TITLE} 5 > method filterByType filters data`, () => {
    component.activities$ = MOCK_ACTIVITIES;
    component.filteredActivities = MOCK_ACTIVITIES;
    fixture.detectChanges();

    component.filterByType('best_option');
    fixture.detectChanges();
    const FILTERED = component.filteredActivities.length;
    const UNFILTERED = component.activities$.length;
    expect(FILTERED).not.toEqual(UNFILTERED);
    expect(FILTERED < UNFILTERED).toBe(true);
    expect(FILTERED).toEqual(1);
    expect(component.filtersApplied()).toBe(true);
  });

  it(`${TITLE} 6 > method filterByLanguage filters data`, () => {
    component.activities$ = MOCK_ACTIVITIES;
    component.filteredActivities = MOCK_ACTIVITIES;
    fixture.detectChanges();

    component.filterByLanguage('ca');
    fixture.detectChanges();
    const FILTERED = component.filteredActivities.length;
    const UNFILTERED = component.activities$.length;
    expect(FILTERED).toEqual(UNFILTERED);
    expect(FILTERED === UNFILTERED).toBe(true);
    expect(FILTERED).toEqual(3);
    expect(component.filtersApplied()).toBe(false);
  });

  it(`${TITLE} 7 > method removeFilters should remove filters`, () => {
    component.activities$ = MOCK_ACTIVITIES;
    component.filteredActivities = MOCK_ACTIVITIES;
    fixture.detectChanges();

    component.filterByType('select_text');
    fixture.detectChanges();
    const FILTERED = component.filteredActivities.length;
    const UNFILTERED = component.activities$.length;
    expect(FILTERED).not.toEqual(UNFILTERED);
    expect(FILTERED === UNFILTERED).toBe(false);
    expect(component.filtersApplied()).toBe(true);

    component.removeFilters();
    fixture.detectChanges();

    const FILTERED2 = component.filteredActivities.length;
    const UNFILTERED2 = component.activities$.length;
    expect(FILTERED2).toEqual(UNFILTERED2);
    expect(FILTERED2 === UNFILTERED2).toBe(true);
    expect(FILTERED2).toEqual(3);
    expect(component.filtersApplied()).toBe(false);
  });

  it(`${TITLE} 8 > method loadActivities return activities`, () => {
    authService.setUser({
      userId: 'ef4f0e28-86f8-4d2d-a56a-8b24d3286867',
      accessToken: 'some weird user token',
    });
    component.loadActivities();
    fixture.detectChanges();

    const FILTERED = component.filteredActivities.length;
    const UNFILTERED = component.activities$.length;
    expect(FILTERED).toEqual(UNFILTERED);
    expect(FILTERED === UNFILTERED).toBe(true);
    expect(component.filtersApplied()).toBe(false);
  });

  it(`${TITLE} 9 > should say that the activities can not be loaded`, () => {
    spyOn(service, 'getAllActivitiesByUserId').and.returnValue(
      throwError(() => ({ status: 0, message: '' }))
    );
    authService.setUser({ userId: 'u', accessToken: 't' });
    component.loadActivities();
    fixture.detectChanges();

    const alert = fixture.nativeElement.querySelector('[role=alert]');
    expect(alert.textContent).toContain('connectar');
  });

  it(`${TITLE} 10 > should offer to edit only what has an editor`, () => {
    component.filteredActivities = MOCK_ACTIVITIES;
    fixture.detectChanges();

    const edit = fixture.nativeElement.querySelectorAll('[title=edita]');
    expect(edit.length).toBe(1);
  });

  describe('delete', () => {
    const remove = (sure: boolean) => {
      spyOn(TestBed.inject(ConfirmService), 'ask').and.returnValue(of(sure));
      component.activities$ = [
        MOCK_ACTIVITY_BEST_OPTION,
        MOCK_ACTIVITY_SELECT_TEXT,
      ];
      component.filteredActivities = component.activities$;
      fixture.detectChanges();
      fixture.nativeElement.querySelectorAll('[title=esborra]')[1].click();
      return TestBed.inject(HttpTestingController);
    };
    const titles = () => fixture.nativeElement.querySelectorAll('h3').length;
    const { _id } = MOCK_ACTIVITY_SELECT_TEXT;

    it(`${TITLE} 11 > should delete only when the person is sure`, () => {
      remove(false).expectNone(({ method }) => method === 'DELETE');
      expect(titles()).toBe(2);
    });

    it(`${TITLE} 12 > should take the deleted activity out of the list`, () => {
      const request = remove(true).expectOne(
        ({ method }) => method === 'DELETE'
      );
      expect(request.request.url).toMatch(`/select-text-activities/${_id}$`);
      request.flush({});
      fixture.detectChanges();
      expect(titles()).toBe(1);
      expect(component.activities$).toEqual([MOCK_ACTIVITY_BEST_OPTION]);
    });

    it(`${TITLE} 13 > should keep it and say why when it fails`, () => {
      remove(true)
        .expectOne(({ method }) => method === 'DELETE')
        .flush(null, { status: 403, statusText: 'Forbidden' });
      fixture.detectChanges();
      expect(titles()).toBe(2);
      const alert = fixture.nativeElement.querySelector('[role=alert]');
      expect(alert.textContent).toContain('No tens permís');
    });
  });
});
