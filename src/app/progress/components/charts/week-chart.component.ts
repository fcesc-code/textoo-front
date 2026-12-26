import { formatDate } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  Input,
  LOCALE_ID,
} from '@angular/core';
import { Week } from '../../models/progress.dto';

/** The accuracy of each week. Those without results stay empty. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-week-chart',
  templateUrl: './week-chart.component.html',
})
export class WeekChartComponent {
  @Input() weeks: Week[] = [];

  constructor(@Inject(LOCALE_ID) private locale: string) {}

  /** Not more than six, and always the last one. */
  hasLabel(index: number): boolean {
    const step = Math.ceil(this.weeks.length / 6);
    return (this.weeks.length - 1 - index) % step === 0;
  }

  describe({ week, played, accuracy }: Week): string {
    const day = formatDate(week, 'd/M/y', this.locale);
    return accuracy === null
      ? `Setmana del ${day}: sense resultats`
      : `Setmana del ${day}: ${Math.round(accuracy)} % d'encerts, ` +
          `${played} ${played === 1 ? 'vegada' : 'vegades'}`;
  }
}
