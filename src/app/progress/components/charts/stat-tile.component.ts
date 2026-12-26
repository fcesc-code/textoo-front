import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-stat-tile',
  template: `
    <div class="h-full rounded-lg border border-slate-200 bg-white px-4 py-3">
      <dt class="text-slate-600">{{ label }}</dt>
      <dd class="text-3xl font-semibold text-slate-900">{{ value }}</dd>
      @if (note) {
        <dd class="text-sm text-slate-600">{{ note }}</dd>
      }
    </div>
  `,
})
export class StatTileComponent {
  @Input() label = '';
  @Input() value: string | number | null = '';
  @Input() note = '';
}
