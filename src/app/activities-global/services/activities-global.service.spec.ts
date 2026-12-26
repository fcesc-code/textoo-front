import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SharedService } from 'src/app/shared/services/shared.service';
import { API_CONTROLLERS, API_URL } from 'src/routes/API_ROUTES';
import {
  MOCK_ACTIVITY_TRANSFORM_ASPECT,
  MOCK_ACTIVITY_BEST_OPTION,
  MOCK_ACTIVITY_SELECT_TEXT,
} from 'mockdata/activity.mock';
import { ActivitiesGlobalService } from './activities-global.service';

describe('activities-global > services > sharedService', () => {
  const TITLE = 'test';
  let mockHttp: HttpTestingController;
  let sharedService: SharedService;
  let service: ActivitiesGlobalService;
  const MOCK_ACTIVITIES = [
    MOCK_ACTIVITY_BEST_OPTION,
    MOCK_ACTIVITY_SELECT_TEXT,
    MOCK_ACTIVITY_TRANSFORM_ASPECT,
  ];

  const API = `${API_URL}/${API_CONTROLLERS.activities}`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ActivitiesGlobalService, SharedService],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    });
    sharedService = TestBed.inject(SharedService);
    service = TestBed.inject(ActivitiesGlobalService);
    mockHttp = TestBed.inject(HttpTestingController);
  });

  it(`${TITLE} 1 > should be created`, () => {
    expect(service).toBeTruthy();
  });

  it(`${TITLE} 2 > getAllActivities method should return a list of activities`, () => {
    service.getAllActivities().subscribe((activities) => {
      expect(activities).not.toBeFalsy();
      // The other has no screen to play it.
      expect(activities).toEqual(MOCK_ACTIVITIES);
    });

    const req = mockHttp.expectOne(`${API}/all`);

    expect(req.request.method).toBe('GET');

    req.flush([
      ...MOCK_ACTIVITIES,
      { ...MOCK_ACTIVITY_BEST_OPTION, type: 'fill_gaps' },
    ]);
  });

  it(`${TITLE} 3 > getAllActivitiesByUserId should return a list of activites from a given user`, () => {
    const MOCK_USER_ID = 'ef4f0e28-86f8-4d2d-a56a-8b24d3286867';
    const FILTERED_MOCK_ACTIVITIES = MOCK_ACTIVITIES.filter(
      (activity) => activity.author === MOCK_USER_ID
    );
    service.getAllActivitiesByUserId(MOCK_USER_ID).subscribe((activities) => {
      expect(activities).not.toBeFalsy();
      expect(activities.map(({ type }: any) => type)).toEqual([
        'select_text',
        'transform_aspect',
      ]);
    });

    const req = mockHttp.expectOne(`${API}/byUser/${MOCK_USER_ID}`);

    expect(req.request.method).toBe('GET');

    req.flush(FILTERED_MOCK_ACTIVITIES);
  });

  it(`${TITLE} 4 > getActivitiesToTeach should add the own ones that are not for everybody`, () => {
    const everybody = { ...MOCK_ACTIVITY_BEST_OPTION, _id: 'a' };
    const own = { ...everybody, _id: 'b', visibility: 'classes' };
    let ids: string[] = [];
    service
      .getActivitiesToTeach('me')
      .subscribe((all) => (ids = all.map(({ _id }) => _id)));
    mockHttp.expectOne(`${API}/byUser/me`).flush([everybody, own]);
    mockHttp.expectOne(`${API}/all`).flush([everybody]);
    expect(ids).toEqual(['b', 'a']);
  });
});
