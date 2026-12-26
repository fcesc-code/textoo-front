import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

const LABELS = {
  learn: { text: 'Per a alumnes', look: 'bg-emerald-100 text-emerald-900' },
  teach: { text: 'Per a professors', look: 'bg-emerald-900 text-white' },
  all: { text: 'Per a tothom', look: 'bg-slate-200 text-slate-900' },
};

/** What a page is for, and for whom. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-page-intro',
  template: `
    <p class="mx-auto mb-5 max-w-2xl px-4 text-center text-base text-slate-700">
      <span
        [class]="
          'mr-1 inline-block rounded-full px-3 text-sm font-semibold ' +
          label.look
        "
        >{{ label.text }}</span
      >
      <ng-content></ng-content>
    </p>
  `,
})
export class PageIntroComponent {
  @Input({ required: true }) for: keyof typeof LABELS = 'all';

  get label() {
    return LABELS[this.for];
  }
}
