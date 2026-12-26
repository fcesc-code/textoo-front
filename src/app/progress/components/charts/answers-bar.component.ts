import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Totals } from '../../models/progress.dto';

/** All the answers, divided in right, wrong and omitted. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-answers-bar',
  template: `
    <div class="flex h-3 w-full gap-[2px]" aria-hidden="true">
      @for (part of parts; track part.name) {
        @if (part.count) {
          <div
            class="h-full min-w-[4px] rounded-sm"
            [class]="part.colour"
            [style.flex-grow]="part.count"
            [title]="part.name + ': ' + part.count"
          ></div>
        }
      }
    </div>
    <ul class="mt-3 flex flex-wrap gap-x-6 gap-y-1">
      @for (part of parts; track part.name) {
        <li class="flex items-center gap-2">
          <span
            class="inline-block h-3 w-3 rounded-sm"
            aria-hidden="true"
            [class]="part.colour"
          ></span>
          <span>
            {{ part.sign }} <strong>{{ part.count }}</strong>
            {{ part.name }} ({{ part.percent }} %)
          </span>
        </li>
      }
    </ul>
  `,
})
export class AnswersBarComponent {
  parts: {
    name: string;
    sign: string;
    colour: string;
    count: number;
    percent: number;
  }[] = [];

  @Input() set totals({
    correct,
    incorrect,
    unanswered,
  }: Pick<Totals, 'correct' | 'incorrect' | 'unanswered'>) {
    const all = correct + incorrect + unanswered || 1;
    const part = (name: string, sign: string, colour: string, count: number) => ({
      name,
      sign,
      colour,
      count,
      percent: Math.round((count / all) * 100),
    });
    this.parts = [
      part('bones', '✓', 'bg-teal-600', correct),
      part('errors', '✗', 'bg-orange-700', incorrect),
      part('omeses', '○', 'bg-slate-400', unanswered),
    ];
  }
}
