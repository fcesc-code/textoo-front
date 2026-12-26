import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TypeTotals } from '../../models/progress.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-type-totals',
  template: `
    <ul class="flex flex-col gap-3">
      @for (type of types; track type.type) {
        <li>
          <span class="flex justify-between gap-4">
            <span class="first-letter:uppercase">{{ type.type | typeName }}</span>
            <span class="text-slate-600">
              {{ type.played }} {{ type.played === 1 ? 'vegada' : 'vegades' }}
            </span>
          </span>
          <app-meter [value]="type.accuracy"></app-meter>
        </li>
      }
    </ul>
  `,
})
export class TypeTotalsComponent {
  @Input() types: TypeTotals[] = [];
}
