import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { PLAYABLE_TYPES } from 'src/app/activities-shared/models/Activity.dto';
import { SharedService } from 'src/app/shared/services/shared.service';
import { MyProgress } from '../../models/progress.dto';
import { ResultsService } from '../../services/results.service';
import { trendText } from '../../utils/trend';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-my-progress',
  templateUrl: './my-progress.component.html',
})
export class MyProgressComponent implements OnInit {
  data: MyProgress | null = null;
  trend = '';
  answers = 0;
  error = '';

  constructor(
    private resultsService: ResultsService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.resultsService.mine().subscribe({
      next: (data) => {
        const { correct, incorrect, unanswered } = data.totals;
        this.answers = correct + incorrect + unanswered;
        this.trend = trendText(data.trend);
        this.data = data;
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  canPlay(type: string): boolean {
    return PLAYABLE_TYPES.includes(type);
  }

  play({ type, activity }: { type: string; activity: string }): string {
    return `/activity/${type}/play/${activity}`;
  }
}
