import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  ActivityFiltersComponent,
  Filterable,
} from './activity-filters.component';

const TAG =
  'rounded-md px-4 py-2 text-slate-900 underline-offset-4 hover:underline';

/** The language, the type and the keywords of an activity, to filter by them. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activity-tags',
  template: `
    <ul class="my-3 flex flex-wrap gap-3">
      <li>
        <button
          type="button"
          [class]="tag + ' bg-green-200'"
          [attr.aria-label]="'Filtrar per ' + (activity.language | getLanguage)"
          (click)="filters.set('language', activity.language)"
        >
          {{ activity.language | getLanguage }}
        </button>
      </li>
      <li>
        <button
          type="button"
          [class]="tag + ' bg-lime-100'"
          [attr.aria-label]="'Filtrar per ' + (activity.type | typeName)"
          (click)="filters.set('type', activity.type)"
        >
          {{ activity.type | typeName }}
        </button>
      </li>
      @for (keyword of activity.keywords; track $index) {
        <li>
          <button
            type="button"
            [class]="tag + ' bg-emerald-100'"
            [attr.aria-label]="'Filtrar per ' + keyword"
            (click)="filters.set('keyword', keyword)"
          >
            {{ keyword }}
          </button>
        </li>
      }
    </ul>
  `,
})
export class ActivityTagsComponent {
  readonly tag = TAG;
  @Input() activity!: Filterable;
  @Input() filters!: ActivityFiltersComponent;
}
