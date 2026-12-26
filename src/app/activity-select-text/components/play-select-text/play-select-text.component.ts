import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {
  ActivitiesSharedService,
  ReceivedActivity,
} from '../../../activities-shared/services/activities-shared.service';
import {
  ActivitySelectText,
  ActivitySelectTextConstructor,
  TextSelection,
} from '../../models/ActivitySelectText.dto';
import {
  debounceTime,
  fromEvent,
  merge,
  Subscription,
  tap,
} from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import {
  Answer,
  AnswerType,
} from '../../../activities-shared/models/Answer.dto';
import { checkSelections, penaltyOf } from './play-select-text.check-utils';
import { reviewItems, reviewText } from './play-select-text.review-utils';
import { textSelection } from './play-select-text.get-selection-utils';
import {
  addSelection,
  mergeAdjacents,
  orderSelectionArray,
  removeSubsets,
} from './play-select-text.selections-utils';
import { ReviewItem } from '../../../activities-shared/components/review/activity-review.component';
import { ActivityPlayer } from 'src/app/activities-shared/components/play-activity/activity-player';
import { AuthService } from 'src/app/auth/services/auth.service';
import { PlayedActivity } from 'src/app/progress/services/results.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-play-select-text',
  templateUrl: './play-select-text.component.html',
  styleUrls: ['./play-select-text.component.sass'],
})
export class PlaySelectTextComponent
  extends ActivityPlayer<ActivitySelectTextConstructor>
  implements OnInit, OnChanges, OnDestroy, AfterViewInit
{
  activity$!: Subscription;
  activity!: ActivitySelectText;
  UIevents$!: Subscription;
  selectedText!: TextSelection[];
  idMainSelector: string = 'activityMainText';
  idSecondarySelector: string = 'activitySecondaryText';
  idSecondarySelectorExp: RegExp = new RegExp(
    `${this.idSecondarySelector}-[0-9]+`,
    ''
  );
  idHighlightedSelector: string = 'activityHighlightedText';
  answers!: Answer;

  /** Something may have been selected, and it is not kept yet. */
  private justSelected = false;

  reviewText = '';
  reviewItems: ReviewItem[] = [];

  openingError = '';

  constructor(
    private activitiesSharedService: ActivitiesSharedService,
    private activatedRoute: ActivatedRoute,
    private authService: AuthService
  ) {
    super();
    this.selectedText = [];
  }
  @Input() game: string = '';

  ngOnInit(): void {
    const activityId = this.getId();
    this.loadActivity(activityId);
  }

  ngOnChanges(): void {
    const activityId = this.getId();
    this.loadActivity(activityId);
  }

  getId() {
    const activityId: string | null =
      this.game || this.activatedRoute.snapshot.paramMap.get('id') || '';
    return activityId;
  }

  loadActivity(activityId: string) {
    if (activityId) {
      this.activity$ = this.activitiesSharedService
        .getActivityById(activityId)
        .subscribe({
          next: (activity) => {
            this.classInitializer(activity);
            this.showTitle(activity.title);
            this.startedAt = Date.now();
          },
          error: (error) => {
            this.openingError =
              this.activitiesSharedService.openingError(error);
          },
        });
    }
  }

  ngAfterViewInit(): void {
    const ended = (event: string, wait: number) =>
      fromEvent(document, event).pipe(
        tap(() => (this.justSelected = true)),
        debounceTime(wait)
      );
    // Phones can take a while to select what was touched.
    this.UIevents$ = merge(ended('touchend', 500), ended('mouseup', 0)).subscribe(
      () => this.takeSelection()
    );
  }

  /** Keeps what has just been selected in the page. */
  private takeSelection(): void {
    if (!this.justSelected) return;
    this.justSelected = false;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;
    const { id = '' } = selection.anchorNode?.parentElement ?? {};
    const isInTheText =
      id === this.idMainSelector ||
      id === this.idHighlightedSelector ||
      this.idSecondarySelectorExp.test(id);
    if (!isInTheText) return;
    const selected = this.getTextSelection(selection);
    if (selected) this.updateSelectionArray(selected);
  }

  ngOnDestroy(): void {
    if (this.activity$) this.activity$.unsubscribe();
    if (this.UIevents$) this.UIevents$.unsubscribe();
  }

  classInitializer(activity: ReceivedActivity): void {
    this.activity = this.activitiesSharedService.initializeActivity(
      activity
    ) as ActivitySelectText;
  }

  getTextSelection(selection: Selection): TextSelection | null {
    const page = document.getElementById(this.idMainSelector);
    return page && textSelection(selection, page, this.getText());
  }

  updateSelectionArray(newSelection: TextSelection): void {
    const newArray = addSelection(newSelection, this.selectedText);
    const orderedArray = orderSelectionArray(newArray);
    const withoutSubsets = removeSubsets(orderedArray);
    const mergedAdjacents = mergeAdjacents(withoutSubsets);
    this.selectedText = mergedAdjacents;
  }

  getText(): string {
    return this.activity?.text ? this.activity.text : '';
  }

  protected hasAnswers(): boolean {
    this.takeSelection();
    return this.selectedText.length > 0;
  }

  protected readAnswers(): PlayedActivity {
    this.takeSelection();
    return {
      ...this.whatWasPlayed(this.activity.id),
      selections: this.selectedText.map(({ start, end }) => ({ start, end })),
    };
  }

  protected correct({ text, positions }: ActivitySelectTextConstructor): void {
    const selections = this.played.selections!.map((place) => ({
      ...place,
      selected: text.slice(place.start, place.end + 1),
    }));
    const answers = checkSelections(selections, positions);
    const count = (type: AnswerType) =>
      answers.filter(({ value }) => value === type).length;

    this.reviewText = reviewText(text, answers, positions);
    this.reviewItems = reviewItems(text, answers, positions);

    const { userId } = this.authService.getUser();

    this.answers = new Answer({
      total: positions.length,
      correct: count(AnswerType.CORRECT),
      incorrect: count(AnswerType.INCORRECT),
      unanswered: count(AnswerType.UNANSWERED),
      penalty: penaltyOf(answers, positions),
      pointsPerQuestion: this.activity?.scores.scorePerQuestion,
      activityId: this.activity?.id,
      userId: userId,
      answers,
    });
  }


  removeSelections(): void {
    this.justSelected = false;
    this.selectedText = [];
  }
}
