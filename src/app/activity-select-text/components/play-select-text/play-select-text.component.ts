import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { ActivitiesSharedService } from '../../../activities-shared/services/activities-shared.service';
import {
  ActivitySelectText,
  TextSelection,
} from '../../models/ActivitySelectText.dto';
import {
  debounceTime,
  filter,
  fromEvent,
  map,
  merge,
  Subscription,
} from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import {
  Answer,
  AnswerType,
} from '../../../activities-shared/models/Answer.dto';
import { checkSelections } from './play-select-text.check-utils';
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
  extends ActivityPlayer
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
    this.selectedText = [];
  }
  @Input() game: string = '';
  @Output() answerEvent: EventEmitter<PlayedActivity> = new EventEmitter();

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
          next: (activity: ActivitySelectText) => {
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
    const UItouchEvents$ = fromEvent(document, 'touchend');
    const UImouseEvents$ = fromEvent(document, 'mouseup');
    this.UIevents$ = merge(UItouchEvents$, UImouseEvents$)
      .pipe(
        debounceTime(500),
        map((): Selection => {
          const selection: Selection | null = window.getSelection();
          return selection as Selection;
        }),
        filter((data: any) => data !== undefined || data !== null),
        filter((selection: Selection) => {
          const directParentId = selection?.anchorNode?.parentElement?.id || '';
          const isMainSelector = directParentId === this.idMainSelector;
          const isSecondarySelector = this.idSecondarySelectorExp.test(
            directParentId || ''
          );
          const isHighlightedSelector =
            directParentId === this.idHighlightedSelector;
          return isMainSelector || isSecondarySelector || isHighlightedSelector;
        }),
        filter((selection: Selection) => !selection.isCollapsed),
        map((selection: Selection) => this.getTextSelection(selection))
      )
      .subscribe((selection) => {
        if (selection) this.updateSelectionArray(selection);
      });
  }

  ngOnDestroy(): void {
    if (this.activity$) this.activity$.unsubscribe();
    if (this.UIevents$) this.UIevents$.unsubscribe();
  }

  classInitializer(activity: ActivitySelectText): void {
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
    return this.selectedText.length > 0;
  }

  setAnswers(): Answer {
    const answers = checkSelections(this.selectedText, this.activity.positions);
    this.played = {
      ...this.whatWasPlayed(),
      selections: this.selectedText.map(({ start, end }) => ({ start, end })),
    };
    const count = (type: AnswerType) =>
      answers.filter(({ value }) => value === type).length;

    const { text, positions } = this.activity;
    this.reviewText = reviewText(text, answers, positions);
    this.reviewItems = reviewItems(text, answers, positions);

    const { userId } = this.authService.getUser();

    const ANSWER = new Answer({
      total: this.activity?.positions?.length,
      correct: count(AnswerType.CORRECT),
      incorrect: count(AnswerType.INCORRECT),
      unanswered: count(AnswerType.UNANSWERED),
      pointsPerQuestion: this.activity?.scores.scorePerQuestion,
      activityId: this.activity?.id,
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

  removeSelections(): void {
    this.selectedText = [];
  }
}
