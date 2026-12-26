import { ChangeDetectionStrategy, Component,
  Input,
  OnDestroy,
  OnInit } from '@angular/core';
import {
  ActivitiesSharedService,
  ReceivedActivity,
} from 'src/app/activities-shared/services/activities-shared.service';
import {
  ActivityBestOption,
  ActivityBestOptionConstructor,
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
  penaltyOf,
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
  extends ActivityPlayer<ActivityBestOptionConstructor>
  implements OnInit, OnDestroy
{
  activity$!: Subscription;
  activity!: ActivityBestOption;
  selectedOptions!: OptionSelection[];
  idSelector: string = 'activityMainText';
  textWithQuestions!: string;
  questions!: Question_ActivityBestOption[];
  answers!: Answer;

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

  ngOnInit(): void {
    this.selectedOptions = [];
    const activityId =
      this.game || this.activatedRoute.snapshot.paramMap.get('id');
    this.textWithQuestions = `Carregant l'activitat...`;

    if (activityId) {
      this.activity$ = this.activitiesSharedService
        .getActivityById(activityId)
        .subscribe({
          next: (activity) => {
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

  classInitializer(activity: ReceivedActivity): void {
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

  protected readAnswers(): PlayedActivity {
    return {
      ...this.whatWasPlayed(this.activity.id),
      choices: Array.from(this.chosenOptions(), ([question, option]) => ({
        question,
        option,
      })).filter(({ option }) => option >= 0),
    };
  }

  protected correct(solved: ActivityBestOptionConstructor): void {
    const questions = CustomArrayMethods.arraySort(
      solved.questions || [],
      'position'
    );
    const chosen = new Map(
      this.played.choices!.map((c): [string, number] => [c.question, c.option])
    );
    const answers = checkOptions(questions, chosen);
    this.reviewItems = reviewItems(questions, answers);
    this.reviewText = reviewText(
      solved.text,
      questions,
      this.reviewItems
    );
    const count = (type: AnswerType) =>
      answers.filter(({ value }) => value === type).length;

    const { userId } = this.authService.getUser();

    this.answers = new Answer({
      total: questions.length,
      correct: count(AnswerType.CORRECT),
      incorrect: count(AnswerType.INCORRECT),
      penalty: penaltyOf(questions, answers),
      pointsPerQuestion: this.activity.scores.scorePerQuestion,
      activityId: this.activity.id,
      userId: userId,
      answers,
    });
  }

}
