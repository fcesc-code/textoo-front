import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** A percentage of right answers, as a bar and as a number. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-meter',
  template: `
    <span class="flex items-center gap-2">
      <span
        class="block h-2 min-w-[3rem] grow overflow-hidden rounded bg-teal-100"
        aria-hidden="true"
      >
        <span class="block h-full bg-teal-600" [style.width.%]="value ?? 0"></span>
      </span>
      <span class="w-14 shrink-0 text-right tabular-nums">
        {{ value === null ? '–' : rounded + ' %' }}
      </span>
    </span>
  `,
})
export class MeterComponent {
  @Input() value: number | null = null;

  get rounded(): number {
    return Math.round(this.value ?? 0);
  }
}
