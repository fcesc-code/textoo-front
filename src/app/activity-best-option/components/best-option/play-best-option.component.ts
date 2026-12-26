import { ChangeDetectionStrategy, Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output } from '@angular/core';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import {
  ActivityBestOption,
  Question_ActivityBestOption,
  OptionSelection,
} from '../../../activity-best-option/models/ActivityBestOption.dto';
import { Subscription } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { CustomArrayMethods } from 'src/app/shared/utils/arrays';
import { ID_PREFIX } from '../../pipes/add-option.marks';
import {
  Answer,
  AnswerType,
} from 'src/app/activities-shared/models/Answer.dto';
import { ReviewItem } from 'src/app/activities-shared/components/review/activity-review.component';
import {
  checkOptions,
  reviewItems,
  reviewText,
} from './play-best-option.review-utils';
import { ActivityPlayer } from 'src/app/activities-shared/components/play-activity/activity-player';
import { AuthService } from 'src/app/auth/services/auth.service';
import { PlayedActivity } from 'src/app/progress/services/results.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-play-best-option',
  templateUrl: './play-best-option.component.html',
  styleUrls: ['./play-best-option.component.sass'],
})
export class PlayBestOptionComponent
  extends ActivityPlayer
  implements OnInit, OnDestroy
{
  activity$!: Subscription;
  activity!: ActivityBestOption;
  selectedOptions!: OptionSelection[];
  idSelector: string = 'activityMainText';
  textWithQuestions!: string;
  questions!: Question_ActivityBestOption[];
  answers!: Answer;

  played!: PlayedActivity;
  private startedAt = Date.now();
  reviewText = '';
  reviewItems: ReviewItem[] = [];

  openingError = '';

  constructor(
    private activitiesSharedService: ActivitiesSharedService,
    private activatedRoute: ActivatedRoute,
    private authService: AuthService
  ) {
    super();
  }
  @Input() game: string = '';
  @Output() answerEvent: EventEmitter<PlayedActivity> = new EventEmitter();

  ngOnInit(): void {
    this.selectedOptions = [];
    const activityId =
      this.game || this.activatedRoute.snapshot.paramMap.get('id');
    this.textWithQuestions = `Carregant l'activitat...`;

    if (activityId) {
      this.activity$ = this.activitiesSharedService
        .getActivityById(activityId)
        .subscribe({
          next: (activity: ActivityBestOption) => {
            this.classInitializer(activity);
            this.showTitle(activity.title);
            this.startedAt = Date.now();
            this.textWithQuestions = this.activity.text;
            this.questions = CustomArrayMethods.arraySort(
              this.activity.questions || [],
              'position'
            );
          },
          error: (error) => {
            this.openingError =
              this.activitiesSharedService.openingError(error);
          },
        });
    }
  }

  ngOnDestroy(): void {
    if (this.activity$) this.activity$.unsubscribe();
  }

  classInitializer(activity: any): void {
    this.activity = this.activitiesSharedService.initializeActivity(
      activity
    ) as ActivityBestOption;
  }

  private chosenOptions(): Map<string, number> {
    // The first option of each list is the empty one.
    return new Map(
      (this.questions ?? []).map(({ id }): [string, number] => {
        const list = document.getElementById(`${ID_PREFIX}${id}`);
        return [id, ((list as HTMLSelectElement)?.selectedIndex ?? 0) - 1];
      })
    );
  }

  protected hasAnswers(): boolean {
    return [...this.chosenOptions().values()].some((option) => option >= 0);
  }

  setAnswers(): Answer {
    const chosen = this.chosenOptions();
    const answers = checkOptions(this.questions, chosen);
    this.reviewItems = reviewItems(this.questions, answers);
    this.reviewText = reviewText(
      this.textWithQuestions,
      this.questions,
      this.reviewItems
    );
    this.played = {
      ...this.whatWasPlayed(),
      choices: Array.from(chosen, ([question, option]) => ({
        question,
        option,
      })).filter(({ option }) => option >= 0),
    };
    const count = (type: AnswerType) =>
      answers.filter(({ value }) => value === type).length;

    const { userId } = this.authService.getUser();

    const ANSWER = new Answer({
      total: this.questions.length,
      correct: count(AnswerType.CORRECT),
      incorrect: count(AnswerType.INCORRECT),
      pointsPerQuestion: this.activity.scores.scorePerQuestion,
      activityId: this.activity.id,
      userId: userId,
      answers,
    });

    this.answerEvent.emit(this.played);
    return ANSWER;
  }

  private whatWasPlayed() {
    const seconds = Math.round((Date.now() - this.startedAt) / 1000);
    return {
      activityId: this.activity.id,
      // A page can be open for days, or the clock can change.
      seconds: Math.min(Math.max(seconds, 0), 86_400),
      game: this.multiplayer,
    };
  }

  getResults(): void {
    this.answers = this.setAnswers();
    this.completed = true;
  }

  replay(): void {
    this.completed = !this.completed;
    this.startedAt = Date.now();
  }
}
