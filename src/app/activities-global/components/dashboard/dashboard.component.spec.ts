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
import { ActivitiesGlobalModule } from '../../activities-global.module';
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
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        ActivitiesGlobalModule,
      ],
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
    const other = { ...MOCK_ACTIVITY_BEST_OPTION, type: 'fill_gaps' };
    component.activities = [MOCK_ACTIVITY_BEST_OPTION, other as any];
    fixture.detectChanges();

    const edit = fixture.nativeElement.querySelectorAll('[title=Editar]');
    expect(edit.length).toBe(1);
  });

  it(`${TITLE} 14 > should tell which ones are not for everybody`, () => {
    const own = { ...MOCK_ACTIVITY_SELECT_TEXT, visibility: 'classes' };
    component.activities = [MOCK_ACTIVITY_BEST_OPTION, own as any];
    fixture.detectChanges();
    const tags = fixture.nativeElement.querySelectorAll('li p app-tag');
    const states = Array.from<Element, string>(tags, (tag) =>
      tag.querySelector('app-highlight')!.textContent!.trim()
    );
    expect(states.sort()).toEqual([
      'Només per a les teves classes',
      'Publicada',
    ]);
  });

  describe('delete', () => {
    const remove = (sure: boolean) => {
      spyOn(TestBed.inject(ConfirmService), 'ask').and.returnValue(of(sure));
      component.activities = [
        MOCK_ACTIVITY_BEST_OPTION,
        MOCK_ACTIVITY_SELECT_TEXT,
      ];
      fixture.detectChanges();
      fixture.nativeElement.querySelector(`[aria-label="Esborrar ${MOCK_ACTIVITY_SELECT_TEXT.title}"]`).click();
      return TestBed.inject(HttpTestingController);
    };
    const titles = () => fixture.nativeElement.querySelectorAll('.activity-title').length;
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
      expect(component.activities).toEqual([MOCK_ACTIVITY_BEST_OPTION]);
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
