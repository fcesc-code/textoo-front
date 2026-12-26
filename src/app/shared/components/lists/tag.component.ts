import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  languageColour,
  TagKind,
  tagIcon,
  tagName,
} from '../../constants/tags';

const LOOKS: Record<TagKind, string> = {
  language: 'rounded-full border border-slate-400 bg-white pr-3 font-semibold',
  variety: 'rounded-full border border-dashed border-slate-500 bg-white px-3',
  type: 'rounded-md bg-violet-100 px-2 text-violet-950',
  level: 'rounded-md border border-sky-700 bg-sky-50 px-2 text-sky-950',
  keyword: 'text-slate-700',
  author: 'font-semibold text-emerald-800',
  state: 'rounded-md px-2 font-semibold',
  plain: 'rounded-md bg-slate-200 px-2',
};
const STATE_LOOKS: Record<string, string> = {
  public: 'bg-emerald-100 text-emerald-950',
  classes: 'bg-slate-200 text-slate-900',
  archived: 'bg-orange-100 text-orange-950',
};

/** A label: its shape, icon and colour say what it is about. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-tag',
  template: `
    <span [class]="'inline-flex items-center gap-1 text-sm leading-7 ' + look">
      @if (kind === 'language') {
        <span
          aria-hidden="true"
          [class]="
            'rounded-l-full pl-3 pr-2 text-xs font-bold uppercase leading-7 text-white ' +
            colour
          "
          >{{ value }}</span
        >
      } @else if (kind === 'keyword') {
        <span aria-hidden="true" class="font-bold text-slate-500">#</span>
      } @else if (icon) {
        <mat-icon aria-hidden="true" class="!h-[18px] !w-[18px] !text-[18px]">{{
          icon
        }}</mat-icon>
      }
      <app-highlight [text]="name" [words]="words"></app-highlight>
    </span>
  `,
})
export class TagComponent {
  @Input({ required: true }) kind: TagKind = 'plain';
  @Input({ required: true }) value = '';
  @Input() words: string[] = [];

  get name(): string {
    return tagName(this.kind, this.value);
  }

  get icon(): string {
    return tagIcon(this.kind, this.value);
  }

  get colour(): string {
    return languageColour(this.value);
  }

  get look(): string {
    const state = this.kind === 'state' ? STATE_LOOKS[this.value] ?? '' : '';
    return `${LOOKS[this.kind]} ${state}`;
  }
}
