import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { PlayBestOptionComponent } from './play-best-option.component';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  DebugElement,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { MOCK_ACTIVITY_BEST_OPTION } from 'mockdata/activity.mock';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  convertToParamMap,
  ParamMap,
  Params,
} from '@angular/router';
import { of, ReplaySubject, throwError } from 'rxjs';
import { SharedModule } from 'src/app/shared/shared.module';
import { ActivityBestOptionModule } from '../../activity-best-option.module';
import { By } from '@angular/platform-browser';
import { AnswerType } from 'src/app/activities-shared/models/Answer.dto';
import { penaltyOf } from './play-best-option.review-utils';

/** As it arrives to play it. */
const UNSOLVED: any = {
  ...MOCK_ACTIVITY_BEST_OPTION,
  questions: MOCK_ACTIVITY_BEST_OPTION.questions.map((question) => ({
    ...question,
    options: question.options.map(({ text, index }) => ({ text, index })),
  })),
};

class ActivatedRouteStub implements Partial<ActivatedRoute> {
  private _paramMap!: ParamMap;
  private subject = new ReplaySubject<ParamMap>();

  paramMap = this.subject.asObservable();
  get snapshot(): ActivatedRouteSnapshot {
    const snapshot: Partial<ActivatedRouteSnapshot> = {
      paramMap: this._paramMap,
    };

    return snapshot as ActivatedRouteSnapshot;
  }

  constructor(initialParams?: Params) {
    this.setParamMap(initialParams);
  }

  setParamMap(params?: Params) {
    const paramMap = convertToParamMap(params as Params);
    this._paramMap = paramMap;
    this.subject.next(paramMap);
  }
}
describe('penaltyOf', () => {
  const option = (correct: boolean, index: number) => ({
    text: String(index),
    correct,
    index,
  });
  const question = (wrong: number) => ({
    id: '1',
    position: 1,
    options: [true, ...Array(wrong).fill(false)].map(option),
  });
  const answer = (value: AnswerType) => ({ id: '1', selected: '', value });

  it('should depend on how many options there are', () => {
    const wrong = [answer(AnswerType.INCORRECT)];
    expect(penaltyOf([question(1)], wrong)).toBe(1);
    expect(penaltyOf([question(4)], wrong)).toBe(0.25);
    for (const value of [AnswerType.CORRECT, AnswerType.UNANSWERED]) {
      expect(penaltyOf([question(1)], [answer(value)])).toBe(0);
    }
  });
});

describe('PlayBestOptionComponent', () => {
  let component: PlayBestOptionComponent;
  let fixture: ComponentFixture<PlayBestOptionComponent>;
  class TemporalComponentForRoutes {}
  let activitiesSharedService: ActivitiesSharedService;
  let debugElement: DebugElement;
  let getSolutions: jasmine.Spy;

  const TITLE = 'Play best-option Component';
  const MOCK_ACTIVITY_ID = MOCK_ACTIVITY_BEST_OPTION._id;

  beforeEach(async () => {
    const routeStub = new ActivatedRouteStub();
    routeStub.setParamMap({ id: MOCK_ACTIVITY_ID });
    await TestBed.configureTestingModule({
      imports: [
        ActivityBestOptionModule,
        SharedModule,
        HttpClientTestingModule,
        RouterTestingModule.withRoutes([
          {
            path: `play/best-option/${MOCK_ACTIVITY_ID}`,
            component: TemporalComponentForRoutes,
          },
        ]),
      ],
      providers: [
        ActivitiesSharedService,
        { provide: ActivatedRoute, useValue: routeStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      declarations: [PlayBestOptionComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    activitiesSharedService = TestBed.inject(ActivitiesSharedService);
    spyOn(activitiesSharedService, 'getActivityById').and.returnValue(
      of(UNSOLVED)
    );
    getSolutions = spyOn(
      activitiesSharedService,
      'getSolutions'
    ).and.returnValue(of(MOCK_ACTIVITY_BEST_OPTION));
    fixture = TestBed.createComponent(PlayBestOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    debugElement = fixture.debugElement;
  });

  it(`${TITLE} 1 > should create`, () => {
    expect(component).toBeTruthy();
  });

  it('should let finish an activity that does not show its source', () => {
    component.activity = {
      ...MOCK_ACTIVITY_BEST_OPTION,
      font: { ...MOCK_ACTIVITY_BEST_OPTION.font, display: false },
    } as any;
    fixture.detectChanges();
    const page = fixture.nativeElement;
    expect(page.querySelector('#showResults')).not.toBeNull();
    expect(page.textContent).not.toContain(MOCK_ACTIVITY_BEST_OPTION.font.author);
  });

  it(`${TITLE} 2 > should set completed to true if validate button is triggered`, () => {
    const validateButton = debugElement.query(By.css('#showResults'));
    validateButton.triggerEventHandler('click', null);
    expect(component.completed).toBeTrue();
  });

  it('should send what was answered to save it', () => {
    debugElement.query(By.css('#showResults')).triggerEventHandler('click', null);
    expect(component.played).toEqual({
      activityId: MOCK_ACTIVITY_ID,
      seconds: jasmine.any(Number) as any,
      game: false,
      choices: [],
    });
  });

  it('should ask for the solutions only to correct', () => {
    expect(getSolutions).not.toHaveBeenCalled();
    component.getResults();
    fixture.detectChanges();
    expect(getSolutions).toHaveBeenCalledOnceWith(MOCK_ACTIVITY_ID);
    const { questions } = component.answers.scores;
    expect(questions.total).toBeGreaterThan(0);
    expect(questions.unanswered).toBe(questions.total);
    expect(component.reviewItems.every(({ right }) => !!right)).toBeTrue();
  });

  it('should not ask for the solutions in a game', () => {
    const sent = jasmine.createSpy();
    component.answerEvent.subscribe(sent);
    component.multiplayer = true;
    component.getResults();
    component.getResults();
    fixture.detectChanges();
    expect(getSolutions).not.toHaveBeenCalled();
    expect(sent).toHaveBeenCalledOnceWith(component.played);
    const page = fixture.nativeElement;
    expect(page.querySelector('#waiting')).not.toBeNull();
    expect(page.querySelector('app-activity-results')).toBeNull();
  });

  it('should keep what is answered when it can not be corrected', () => {
    getSolutions.and.returnValue(
      throwError(() => ({ status: 0, message: '' }))
    );
    component.getResults();
    fixture.detectChanges();
    expect(component.completed).toBeFalse();
    const page = fixture.nativeElement;
    expect(page.querySelector('#checkError').textContent).toContain('connexió');
    getSolutions.and.returnValue(of(MOCK_ACTIVITY_BEST_OPTION));
    component.getResults();
    fixture.detectChanges();
    expect(component.completed).toBeTrue();
    expect(page.querySelector('#checkError')).toBeNull();
  });

  it(`${TITLE} 3 > should set completed to false if replay button is triggered`, () => {
    component.completed = true;
    fixture.detectChanges();
    debugElement = fixture.debugElement;
    const replayButton = debugElement.query(By.css('#replayActivity'));
    replayButton.triggerEventHandler('click', null);
    expect(component.completed).toBeFalse();
  });

  xit(`${TITLE} 4 > should get one incorrect answer if an incorrect answer is set`, () => {
    const question = debugElement.query(By.css('#SEL-3'));
    question.nativeElement.click();
    fixture.detectChanges();
    question.nativeElement.children[1].click();
    fixture.detectChanges();
    const validateButton = debugElement.query(By.css('#showResults'));
    validateButton.triggerEventHandler('click', null);
    const ANSWERS = component.answers.insights;
    const INCORRECT_ANSWERS = ANSWERS.insights.incorrect.length;
    const EXPECTED_INCORRECT_ANSWERS = 1;
    expect(INCORRECT_ANSWERS).toEqual(EXPECTED_INCORRECT_ANSWERS);
  });
});
