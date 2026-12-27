import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TEACHING_TABS } from 'src/app/classes/utils/teaching-tabs';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ActivityTotals, StudentsResults } from '../../models/progress.dto';
import { ResultsService } from '../../services/results.service';
import { RESULT_ORDERS, TYPE_FACET } from '../../utils/order';
import { trendText } from '../../utils/trend';
import { daysFrom } from '../period/period.component';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-students-results',
  templateUrl: './students-results.component.html',
})
export class StudentsResultsComponent implements OnInit {
  data: StudentsResults | null = null;
  days = 0;
  trend = '';
  error = '';
  readonly tabs = TEACHING_TABS('results');
  readonly facets = [TYPE_FACET];
  readonly orders = RESULT_ORDERS;
  readonly texts = ({ title }: ActivityTotals) => [title];
  private request?: Subscription;

  constructor(
    private resultsService: ResultsService,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.load(daysFrom(this.route.snapshot.queryParamMap.get('days')));
  }

  /** The period stays in the address, to share it or to come back. */
  load(days: number): void {
    this.days = days;
    this.error = '';
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { days },
      replaceUrl: true,
    });
    // Only the last period that was chosen is shown.
    this.request?.unsubscribe();
    this.request = this.resultsService.ofStudents(days).subscribe({
      next: (data) => {
        this.trend = trendText(data.trend);
        this.data = data;
      },
      error: (error) => {
        this.data = null;
        this.error = this.sharedService.errorMessage(error);
      },
    });
  }
}
