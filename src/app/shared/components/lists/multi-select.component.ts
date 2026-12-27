import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';
import { TagKind } from '../../constants/tags';

/** To choose one or more of the values of a filter. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-multi-select',
  template: `
    <div class="relative">
      <button
        type="button"
        [id]="name"
        class="flex w-full items-center justify-between gap-2 rounded-md border bg-white px-3 py-2 text-left"
        [class]="chosen.length ? 'border-teal-700 font-semibold' : 'border-slate-500'"
        [attr.aria-expanded]="open"
        [attr.aria-controls]="name + '-options'"
        (click)="open = !open"
      >
        <span class="whitespace-nowrap"
          >{{ label
          }}@if (chosen.length) {<span> ({{ chosen.length }})</span>}</span
        >
        <mat-icon aria-hidden="true">{{
          open ? 'expand_less' : 'expand_more'
        }}</mat-icon>
      </button>
      <fieldset
        [id]="name + '-options'"
        [hidden]="!open"
        class="absolute left-0 z-20 mt-1 max-h-72 w-max min-w-full max-w-[80vw] overflow-y-auto rounded-md border border-slate-300 bg-white p-2 shadow-lg"
      >
        <legend class="sr-only">{{ label }}</legend>
        @for (option of options; track option) {
          <label
            class="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 hover:bg-teal-50"
          >
            <input
              type="checkbox"
              [value]="option"
              [checked]="chosen.includes(option)"
              (change)="toggle(option)"
            />
            <app-tag [kind]="kind" [value]="option"></app-tag>
          </label>
        }
      </fieldset>
    </div>
  `,
})
export class MultiSelectComponent {
  @Input({ required: true }) name = '';
  @Input({ required: true }) label = '';
  @Input({ required: true }) options: string[] = [];
  @Input() kind: TagKind = 'plain';
  @Input() chosen: string[] = [];
  @Output() chosenChange = new EventEmitter<string[]>();
  open = false;

  constructor(private element: ElementRef<HTMLElement>) {}

  toggle(option: string): void {
    this.chosenChange.emit(
      this.chosen.includes(option)
        ? this.chosen.filter((other) => other !== option)
        : [...this.chosen, option]
    );
  }

  @HostListener('document:click', ['$event'])
  @HostListener('focusout', ['$event'])
  closeOutside(event: Event): void {
    const next =
      event instanceof FocusEvent ? event.relatedTarget : event.target;
    // Without another element, the page has only lost the focus.
    if (next && !this.element.nativeElement.contains(next as Node)) {
      this.open = false;
    }
  }

  @HostListener('keydown.escape')
  close(): void {
    if (!this.open) return;
    this.open = false;
    this.element.nativeElement.querySelector('button')?.focus();
  }
}
