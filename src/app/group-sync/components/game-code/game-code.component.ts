import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** What has to be told to the others, so that they can play too. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-game-code',
  template: `
    <p class="text-center">
      Codi:
      <strong
        class="break-all text-emerald-900"
        [class.text-2xl]="code.length < 10"
        [class.tracking-widest]="code.length < 10"
        >{{ code }}</strong
      >
    </p>
    <div class="mt-2 text-center">
      <button
        type="button"
        class="rounded-md border border-teal-700 px-4 py-2 font-semibold text-teal-800 hover:bg-teal-50"
        (click)="copy()"
      >
        Copiar l'enllaç
      </button>
      <p class="break-all pt-1 text-sm" role="status">{{ copied }}</p>
    </div>
  `,
})
export class GameCodeComponent {
  @Input() code = '';
  copied = '';

  async copy(): Promise<void> {
    const link = `${window.location.origin}/games/join/${this.code}`;
    try {
      await navigator.clipboard.writeText(link);
      this.copied = 'Enllaç copiat.';
    } catch {
      // Some browsers do not let it.
      this.copied = link;
    }
  }
}
