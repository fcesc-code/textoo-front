import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { TagKind, tagName } from '../../constants/tags';

export interface Chip {
  /** Of the filter. */
  name: string;
  label: string;
  kind: TagKind;
  value: string;
}

/** The filters that are applied. Each one can be removed. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-chips',
  template: `
    @if (chips.length) {
      <ul class="flex flex-wrap items-center gap-2" aria-label="Filtres aplicats">
        @for (chip of chips; track chip.name + chip.value) {
          <li>
            <button
              type="button"
              class="flex items-center gap-1 rounded-full border border-teal-700 bg-teal-50 py-1 pl-3 pr-2 text-sm text-teal-950 hover:bg-teal-100"
              [attr.aria-label]="'Treure el filtre ' + textOf(chip)"
              (click)="removed.emit(chip)"
            >
              {{ textOf(chip) }}
              <mat-icon
                aria-hidden="true"
                class="!h-[18px] !w-[18px] !text-[18px]"
                >close</mat-icon
              >
            </button>
          </li>
        }
        <li>
          <button
            type="button"
            id="clearFilters"
            class="px-2 font-semibold text-emerald-800 underline"
            (click)="cleared.emit()"
          >
            Treure els filtres
          </button>
        </li>
      </ul>
    }
  `,
})
export class ChipsComponent {
  @Input({ required: true }) chips: Chip[] = [];
  @Output() removed = new EventEmitter<Chip>();
  @Output() cleared = new EventEmitter<void>();

  textOf({ label, kind, value }: Chip): string {
    return value ? `${label}: ${tagName(kind, value)}` : label;
  }
}
