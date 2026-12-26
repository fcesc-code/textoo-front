import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { plain } from 'src/app/shared/utils/plain';
import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';

export interface Filterable {
  title: string;
  task?: string;
  language: string;
  type: string;
  keywords?: string[];
  font?: { author?: string };
}

const text = () => new FormControl('', { nonNullable: true });
const same = (a: string, b: string) => plain(a.trim()) === plain(b.trim());

/** The different values, in order, without repeating those that are the same. */
const different = (values: string[]) =>
  [...new Map(values.map((value) => [plain(value.trim()), value])).values()]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'ca'));

/** A search and some filters that can be combined. The list is in `shown`. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activity-filters',
  templateUrl: './activity-filters.component.html',
  exportAs: 'activityFilters',
})
export class ActivityFiltersComponent implements OnInit, OnDestroy {
  @Input() activities: ListedActivity[] = [];
  /** Keeps the filters in the address, to find them when coming back. */
  @Input() remember = false;
  readonly form = new FormGroup({
    search: text(),
    type: text(),
    language: text(),
    keyword: text(),
    author: text(),
  });
  private changes?: Subscription;

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    if (!this.remember) return;
    const { queryParamMap } = this.route.snapshot;
    for (const [name, control] of Object.entries(this.form.controls)) {
      control.setValue(queryParamMap.get(name) ?? '');
    }
    this.changes = this.form.valueChanges.subscribe((values) => {
      const filled = Object.entries(values).filter(([, value]) => value);
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: Object.fromEntries(filled),
        replaceUrl: true,
      });
    });
  }

  ngOnDestroy(): void {
    this.changes?.unsubscribe();
  }

  get shown(): ListedActivity[] {
    const { search, type, language, keyword, author } = this.form.getRawValue();
    const words = plain(search).split(/\s+/).filter(Boolean);
    return this.activities.filter((activity) => {
      const { title, task = '', keywords = [], font, authorName = '' } = activity;
      const all = plain(
        [title, task, font?.author ?? '', authorName, ...keywords].join(' ')
      );
      return (
        words.every((word) => all.includes(word)) &&
        (!type || same(activity.type, type)) &&
        (!language || same(activity.language, language)) &&
        (!author || same(authorName, author)) &&
        (!keyword || keywords.some((other) => same(other, keyword)))
      );
    });
  }

  get filtered(): boolean {
    return Object.values(this.form.getRawValue()).some((value) => value.trim());
  }

  get types(): string[] {
    return different(this.activities.map(({ type }) => type));
  }

  get languages(): string[] {
    return different(this.activities.map(({ language }) => language));
  }

  get keywords(): string[] {
    return different(
      this.activities.flatMap((activity) => activity.keywords ?? [])
    );
  }

  get authors(): string[] {
    return different(this.activities.map((a) => a.authorName ?? ''));
  }

  set(name: 'type' | 'language' | 'keyword' | 'author', value: string): void {
    // As it is written in the list, to see there which one is chosen.
    const options = {
      type: this.types,
      language: this.languages,
      keyword: this.keywords,
      author: this.authors,
    }[name];
    const option = options.find((other) => same(other, value));
    this.form.controls[name].setValue(option ?? value);
  }

  clear(): void {
    this.form.reset();
  }
}
