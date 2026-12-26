import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';

export const PERIODS = [
  { days: 30, name: 'Últims 30 dies' },
  { days: 90, name: 'Últims 3 mesos' },
  { days: 365, name: 'Últim any' },
];
const DEFAULT_DAYS = 90;

/** The period of an address, or the usual one. */
export const daysFrom = (value: string | null): number =>
  PERIODS.find(({ days }) => String(days) === value)?.days ?? DEFAULT_DAYS;

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-period',
  template: `
    <div class="my-4 flex items-center gap-3">
      <label for="period">Període</label>
      <select
        id="period"
        class="rounded-md border border-slate-400 bg-white px-3 py-2"
        (change)="choose($event)"
      >
        @for (period of periods; track period.days) {
          <option [value]="period.days" [selected]="period.days === days">
            {{ period.name }}
          </option>
        }
      </select>
    </div>
  `,
})
export class PeriodComponent {
  readonly periods = PERIODS;
  @Input() days = DEFAULT_DAYS;
  @Output() daysChange = new EventEmitter<number>();

  choose({ target }: Event): void {
    this.daysChange.emit(Number((target as HTMLSelectElement).value));
  }
}
