import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MOCK_ACTIVITY_TRANSFORM_ASPECT } from 'mockdata/activity.mock';
import { of } from 'rxjs';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import { ActivityTransformAspectModule } from '../../activity-transform-aspect.module';
import { PlayTransformAspectComponent } from './play-transform-aspect.component';

describe('PlayTransformAspectComponent', () => {
  let fixture: ComponentFixture<PlayTransformAspectComponent>;
  let component: PlayTransformAspectComponent;
  let page: HTMLElement;
  const [first] = MOCK_ACTIVITY_TRANSFORM_ASPECT.questions;
  const write = (place: number, text: string) => {
    const field: HTMLTextAreaElement = page.querySelector(
      `#sentence-${place}`
    )!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        ActivityTransformAspectModule,
        HttpClientTestingModule,
        RouterTestingModule,
      ],
    });
    const service = TestBed.inject(ActivitiesSharedService);
    const activity: any = {
      ...MOCK_ACTIVITY_TRANSFORM_ASPECT,
      questions: MOCK_ACTIVITY_TRANSFORM_ASPECT.questions.map(
        ({ providedText }) => ({ providedText })
      ),
    };
    spyOn(service, 'getActivityById').and.returnValue(of(activity));
    spyOn(service, 'getSolutions').and.returnValue(
      of(MOCK_ACTIVITY_TRANSFORM_ASPECT)
    );
    fixture = TestBed.createComponent(PlayTransformAspectComponent);
    component = fixture.componentInstance;
    component.game = MOCK_ACTIVITY_TRANSFORM_ASPECT._id;
    fixture.detectChanges();
    page = fixture.nativeElement;
  });

  it('should show each sentence with its field', () => {
    expect(page.querySelector('label')!.textContent).toContain(
      first.providedText
    );
    expect(page.querySelectorAll('textarea').length).toBe(2);
  });

  it('should also show the ones that do not say where the text is from', () => {
    const { font, ...activity } = component.activity!;
    component.activity = activity as typeof component.activity;
    fixture.detectChanges();
    expect(font).toBeDefined();
    expect(page.querySelector('#showResults')).not.toBeNull();
  });

  it('should correct what is written and show what was right', () => {
    write(0, first.validSolutions[0].toUpperCase());
    component.getResults();
    fixture.detectChanges();
    expect(component.played.texts!.length).toBe(1);
    const { correct, unanswered } = component.answers!.scores.questions;
    expect([correct, unanswered]).toEqual([1, 1]);
    expect(page.querySelector('#reviewList')!.textContent).toContain(
      MOCK_ACTIVITY_TRANSFORM_ASPECT.questions[1].validSolutions[0]
    );
  });

  it('should send what is written when a game ends', () => {
    component.multiplayer = true;
    const sent = jasmine.createSpy();
    component.answerEvent.subscribe(sent);
    component.finish();
    expect(sent).not.toHaveBeenCalled();
    write(1, ' something ');
    component.finish();
    expect(sent.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({
        texts: [{ question: '2', text: 'something' }],
      })
    );
  });
});
