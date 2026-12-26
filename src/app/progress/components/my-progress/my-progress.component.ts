import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { PLAYABLE_TYPES } from 'src/app/activities-shared/models/Activity.dto';
import { SharedService } from 'src/app/shared/services/shared.service';
import { MyProgress, PlayedTotals } from '../../models/progress.dto';
import { ResultsService } from '../../services/results.service';
import { inOrder, ORDERS } from '../../utils/order';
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
  readonly orders = ORDERS;
  order = ORDERS[0].id;
  keyword = '';
  /** Nothing for all of them. */
  language = '';
  private request?: Subscription;
  error = '';

  constructor(
    private resultsService: ResultsService,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const { queryParamMap } = this.route.snapshot;
    this.load(queryParamMap.get('language') ?? '');
  }

  choose(language: string): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { language: language || null },
      replaceUrl: true,
    });
    this.load(language);
  }

  private load(language: string): void {
    this.language = language;
    this.keyword = '';
    this.error = '';
    // Only the last language that was chosen is shown.
    this.request?.unsubscribe();
    this.request = this.resultsService.mine(language).subscribe({
      next: (data) => {
        const { correct, incorrect, unanswered } = data.totals;
        this.answers = correct + incorrect + unanswered;
        this.trend = trendText(data.trend);
        this.data = data;
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  get keywords(): string[] {
    const all = this.data?.activities.flatMap(({ keywords }) => keywords);
    return [...new Set(all)].sort((a, b) => a.localeCompare(b, 'ca'));
  }

  get activities(): PlayedTotals[] {
    const { keyword, order } = this;
    const all = this.data?.activities ?? [];
    return inOrder(
      all.filter(({ keywords }) => !keyword || keywords.includes(keyword)),
      order
    );
  }

  canPlay(type: string): boolean {
    return PLAYABLE_TYPES.includes(type);
  }

  play({ type, activity }: { type: string; activity: string }): string {
    return `/activity/${type}/play/${activity}`;
  }
}
