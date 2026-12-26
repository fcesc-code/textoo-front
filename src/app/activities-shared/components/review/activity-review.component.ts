import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AnswerType } from '../../models/Answer.dto';

export interface ReviewItem {
  value: AnswerType;
  /** What the person has answered. */
  given: string;
  /** What was right, empty when nothing was. */
  right: string;
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activity-review',
  templateUrl: './activity-review.component.html',
})
export class ActivityReviewComponent {
  @Input() items: ReviewItem[] = [];
  types = AnswerType;
}
