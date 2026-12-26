import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { PlaySelectTextComponent } from './play-select-text.component';
import { ActivitiesSharedService } from '../../../activities-shared/services/activities-shared.service';
import {
  CUSTOM_ELEMENTS_SCHEMA,
  DebugElement,
  NO_ERRORS_SCHEMA,
} from '@angular/core';
import { MOCK_ACTIVITY_SELECT_TEXT } from 'mockdata/activity.mock';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  convertToParamMap,
  ParamMap,
  Params,
} from '@angular/router';
import { of, ReplaySubject, throwError } from 'rxjs';
import { SharedModule } from 'src/app/shared/shared.module';
import { ActivitiesSharedModule } from '../../../activities-shared/activities-shared.module';
import { By } from '@angular/platform-browser';
import { HighlightTextPipe } from '../../pipes/highlight-text.pipe';
import { ImproveBreaklinesPipe } from '../../pipes/improve-breaklines.pipe';
import { SanitizePipe } from 'src/app/shared/pipes/sanitize.pipe';

/** As it arrives to play it. */
const UNSOLVED: any = { ...MOCK_ACTIVITY_SELECT_TEXT, positions: undefined };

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
describe('PlaySelectTextComponent', () => {
  let component: PlaySelectTextComponent;
  let fixture: ComponentFixture<PlaySelectTextComponent>;
  class TemporalComponentForRoutes {}
  let activitiesSharedService: ActivitiesSharedService;
  let debugElement: DebugElement;
  let getSolutions: jasmine.Spy;

  const TITLE = 'Play select-text Component';
  const MOCK_ACTIVITY_ID = MOCK_ACTIVITY_SELECT_TEXT._id;

  beforeEach(async () => {
    const routeStub = new ActivatedRouteStub();
    routeStub.setParamMap({ id: MOCK_ACTIVITY_ID });
    await TestBed.configureTestingModule({
      imports: [
        ActivitiesSharedModule,
        SharedModule,
        HttpClientTestingModule,
        RouterTestingModule.withRoutes([
          {
            path: `play/selected-text/${MOCK_ACTIVITY_ID}`,
            component: TemporalComponentForRoutes,
          },
        ]),
      ],
      providers: [
        ActivitiesSharedService,
        { provide: ActivatedRoute, useValue: routeStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      declarations: [
        PlaySelectTextComponent,
        HighlightTextPipe,
        ImproveBreaklinesPipe,
        SanitizePipe,
      ],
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
    ).and.returnValue(of(MOCK_ACTIVITY_SELECT_TEXT));
    fixture = TestBed.createComponent(PlaySelectTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    debugElement = fixture.debugElement;
  });

  it(`${TITLE} 1 > should create`, () => {
    expect(component).toBeTruthy();
  });

  it('should let finish an activity that does not show its source', () => {
    component.activity = {
      ...MOCK_ACTIVITY_SELECT_TEXT,
      font: { ...MOCK_ACTIVITY_SELECT_TEXT.font, display: false },
    } as any;
    fixture.detectChanges();
    const page = fixture.nativeElement;
    expect(page.querySelector('#showResults')).not.toBeNull();
    expect(page.textContent).not.toContain(MOCK_ACTIVITY_SELECT_TEXT.font.author);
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
      selections: [],
    });
  });

  describe('selecting quickly', () => {
    let text: HTMLElement;
    const select = (from: number, to: number, event: string) => {
      const line = text.querySelector('#activitySecondaryText-0') ?? text;
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      const node = walker.nextNode()!;
      window.getSelection()!.setBaseAndExtent(node, from, node, to);
      document.dispatchEvent(new Event(event));
    };
    const kept = () => component.selectedText.map(({ selected }) => selected);

    beforeEach(() => {
      document.body.append(fixture.nativeElement);
      text = fixture.nativeElement.querySelector('#activityMainText');
    });
    afterEach(() => window.getSelection()!.removeAllRanges());

    it('should keep at once what is selected with the mouse', async () => {
      select(0, 2, 'mouseup');
      await new Promise((done) => setTimeout(done, 20));
      expect(kept().length).toBe(1);
    });

    it('should count what is selected just before finishing', () => {
      select(0, 2, 'touchend');
      expect(kept()).toEqual([]);
      component.finish();
      expect(component.played.selections).toEqual([{ start: 0, end: 1 }]);
    });

    it('should not count what is still being selected', () => {
      select(0, 2, 'mousemove');
      component.getResults();
      expect(component.played.selections).toEqual([]);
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

  it('should take points away for the mistakes', () => {
    const [first] = MOCK_ACTIVITY_SELECT_TEXT.positions;
    const play = (...places: [number, number][]) => {
      component.selectedText = places.map(([start, end]) => ({
        start,
        end,
        selected: '',
      }));
      component.completed = false;
      component.getResults();
      return component.answers.scores.points;
    };
    const right: [number, number] = [first.start, first.end];
    const { total, lost } = play(right);
    expect(total).toBeGreaterThan(0);
    expect(lost).toBe(0);
    // As many mistakes as right answers, and more.
    expect(play(right, [9000, 9001])).toEqual(
      jasmine.objectContaining({ total: 0, lost: total })
    );
    expect(play(right, [9000, 9001], [9005, 9006]).total).toBe(0);
    // Nearly right: it only loses its own point.
    expect(play([first.start, first.end + 1]).lost).toBe(0);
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
    getSolutions.and.returnValue(of(MOCK_ACTIVITY_SELECT_TEXT));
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
});
