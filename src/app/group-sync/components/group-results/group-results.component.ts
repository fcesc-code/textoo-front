import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { GroupScore } from '../../interfaces/game.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-group-results',
  templateUrl: './group-results.component.html',
  styleUrls: ['./group-results.component.sass'],
})
export class GroupResultsComponent {
  @Input() groupScores: GroupScore = {} as GroupScore;
}
