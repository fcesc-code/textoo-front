import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ActivityPlayer } from 'src/app/activities-shared/components/play-activity/activity-player';
import { ReviewItem } from 'src/app/activities-shared/components/review/activity-review.component';
import {
  ActivityTransformAspect,
  ActivityTransformAspectConstructor,
} from 'src/app/activities-shared/models/ActivityTransformAspect.dto';
import {
  Answer,
  AnswerType,
} from 'src/app/activities-shared/models/Answer.dto';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import { PlayedActivity } from 'src/app/progress/services/results.service';
import { checkSentences, plain } from '../../sentences';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-play-transform-aspect',
  templateUrl: './play-transform-aspect.component.html',
})
export class PlayTransformAspectComponent
  extends ActivityPlayer<ActivityTransformAspectConstructor>
  implements OnInit, OnDestroy
{
  @Input() game = '';
  activity?: ActivityTransformAspect;
  /** What is written for each sentence. */
  given: string[] = [];
  answers?: Answer;
  reviewItems: ReviewItem[] = [];
  openingError = '';
  private subscription?: Subscription;
  private service = inject(ActivitiesSharedService);
  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    const id = this.game || this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.subscription = this.service.getActivityById(id).subscribe({
      next: (activity) => {
        this.activity = this.service.initializeActivity(
          activity
        ) as ActivityTransformAspect;
        this.given = this.activity.questions.map(() => '');
        this.showTitle(activity.title);
        this.startedAt = Date.now();
      },
      error: (error) =>
        (this.openingError = this.service.openingError(error)),
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  write(place: number, event: Event): void {
    this.given[place] = (event.target as HTMLTextAreaElement).value;
  }

  protected hasAnswers(): boolean {
    return this.given.some((text) => !!plain(text));
  }

  protected readAnswers(): PlayedActivity {
    return {
      ...this.whatWasPlayed(this.activity!.id),
      texts: this.given
        .map((text, i) => ({ question: String(i + 1), text: text.trim() }))
        .filter(({ text }) => !!text),
    };
  }

  protected correct(solved: ActivityTransformAspectConstructor): void {
    this.reviewItems = checkSentences(solved.questions, this.given);
    const count = (type: AnswerType) =>
      this.reviewItems.filter(({ value }) => value === type).length;
    this.answers = new Answer({
      total: solved.questions.length,
      correct: count(AnswerType.CORRECT),
      incorrect: count(AnswerType.INCORRECT),
      pointsPerQuestion: solved.scores.scorePerQuestion,
      activityId: this.activity!.id,
      userId: '',
      answers: [],
    });
  }
}
