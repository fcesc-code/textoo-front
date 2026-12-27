import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { PASSWORD_RULES } from '../../validators/new-password.validator';

/** What a new password needs, and what it already has. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-password-rules',
  template: `
    <div class="mb-4 text-left text-sm">
      <p>La contrasenya ha de tenir:</p>
      <ul>
        @for (rule of rules; track rule.text) {
          @let done = rule.passes.test(value ?? '');
          <li [class]="done ? 'text-emerald-800' : 'text-slate-700'">
            <span aria-hidden="true">{{ done ? '✓' : '○' }}</span>
            {{ rule.text }}
            <span class="sr-only">{{ done ? '(fet)' : '(falta)' }}</span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class PasswordRulesComponent {
  readonly rules = PASSWORD_RULES;
  @Input() value: string | null = '';
}
