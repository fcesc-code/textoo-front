import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { QuestionTotals } from '../../models/progress.dto';

/** How each question goes, and what is answered instead. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-question-table',
  template: `
    @if (questions.length) {
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead>
            <tr class="border-b border-slate-300">
              <th scope="col" class="py-2 pr-4">Resposta bona</th>
              <th scope="col" class="py-2 pr-4">Errors més habituals</th>
              @if (withActivity) {
                <th scope="col" class="py-2 pr-4">Activitat</th>
              }
              <th scope="col" class="py-2 pr-4 text-right">Errors</th>
              <th scope="col" class="py-2 pr-4 text-right">Omeses</th>
              <th scope="col" class="w-1/5 min-w-[9rem] py-2">Encerts</th>
            </tr>
          </thead>
          <tbody>
            @for (question of questions; track $index) {
              <tr class="border-b border-slate-100 align-top">
                <td class="py-2 pr-4 font-semibold">{{ question.right }}</td>
                <td class="py-2 pr-4">
                  @for (mistake of question.mistakes; track $index) {
                    <span class="block">
                      «{{ mistake.given }}»
                      <span class="text-slate-600">× {{ mistake.times }}</span>
                    </span>
                  } @empty {
                    –
                  }
                </td>
                @if (withActivity) {
                  <td class="py-2 pr-4">{{ question.title }}</td>
                }
                <td class="py-2 pr-4 text-right tabular-nums">
                  {{ question.incorrect }}
                </td>
                <td class="py-2 pr-4 text-right tabular-nums">
                  {{ question.unanswered }}
                </td>
                <td class="py-2">
                  <app-meter [value]="question.accuracy"></app-meter>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <p>Cap error: ho han encertat tot.</p>
    }
  `,
})
export class QuestionTableComponent {
  @Input() questions: QuestionTotals[] = [];
  @Input() withActivity = false;
}
