import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { PLAYABLE_TYPES } from 'src/app/activities-shared/models/Activity.dto';
import { Chip } from 'src/app/shared/components/lists/chips.component';
import { SharedService } from 'src/app/shared/services/shared.service';
import { MyProgress, PlayedTotals } from '../../models/progress.dto';
import { ResultsService } from '../../services/results.service';
import { KEYWORD_FACET, ORDERS, TYPE_FACET } from '../../utils/order';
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
  readonly facets = [TYPE_FACET, KEYWORD_FACET];
  readonly texts = ({ title, keywords }: PlayedTotals) => [title, ...keywords];
  /** Nothing for all of them. */
  languages: string[] = [];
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
    this.load(queryParamMap.getAll('language').filter(Boolean));
  }

  choose(languages: string[]): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { language: languages.length ? languages : null },
      replaceUrl: true,
    });
    this.load(languages);
  }

  private load(languages: string[]): void {
    this.languages = languages;
    this.error = '';
    // Only the last languages that were chosen are shown.
    this.request?.unsubscribe();
    this.request = this.resultsService.mine(languages).subscribe({
      next: (data) => {
        const { correct, incorrect, unanswered } = data.totals;
        this.answers = correct + incorrect + unanswered;
        this.trend = trendText(data.trend);
        this.data = data;
      },
      error: (error) => (this.error = this.sharedService.errorMessage(error)),
    });
  }

  get chips(): Chip[] {
    return this.languages.map((value) => ({
      name: 'language',
      label: 'Idioma',
      kind: 'language',
      value,
    }));
  }

  remove({ value }: Chip): void {
    this.choose(this.languages.filter((other) => other !== value));
  }

  canPlay(type: string): boolean {
    return PLAYABLE_TYPES.includes(type);
  }

  play({ type, activity }: { type: string; activity: string }): string {
    return `/activity/${type}/play/${activity}`;
  }
}
