import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AnswerScores } from 'src/app/activities-shared/models/Answer.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activity-results',
  templateUrl: './activity-results.component.html',
  styleUrls: ['./activity-results.component.sass'],
})
export class ActivityResultsComponent {
  @Input() answer: AnswerScores = {} as AnswerScores;
  @Input() multiplayer: boolean = false;
}
