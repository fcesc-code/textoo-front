import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AnswerScores } from 'src/app/activities-shared/models/Answer.dto';

/** From how many of the points, the best first. */
const PICTURES: [number, string][] = [
  [0.95, 'undraw_awards_fieb.svg'],
  [0.8, 'undraw_powerful_re_frhr.svg'],
  [0.4, 'undraw_well_done_i2wr.svg'],
];

/** How it has gone. What is inside, such as the review, goes below. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activity-results',
  templateUrl: './activity-results.component.html',
})
export class ActivityResultsComponent {
  @Input({ required: true }) answer!: AnswerScores;

  get picture(): string {
    const { percent } = this.answer.points;
    const found = PICTURES.find(([from]) => percent > from);
    return found ? found[1] : 'undraw_faq_re_31cw.svg';
  }
}
