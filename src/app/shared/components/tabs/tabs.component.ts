import {
  AfterViewChecked,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
} from '@angular/core';

export interface Tab {
  name: string;
  path: string;
  icon?: string;
  /** Without it, the address is only the path. */
  query?: Record<string, string>;
  active: boolean;
}

/** The parts of a page. Each one has its address, to share it or go back. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-tabs',
  template: `
    <nav
      [attr.aria-label]="label"
      class="mb-5 overflow-x-auto border-b border-slate-300 print:hidden"
    >
      <ul class="flex min-w-max justify-start sm:justify-center">
        @for (tab of tabs; track tab.name) {
          <li>
            <a
              class="flex items-center gap-1 border-b-4 px-4 py-2"
              [class]="
                tab.active
                  ? 'border-teal-700 font-semibold text-teal-900'
                  : 'border-transparent text-slate-700 hover:border-slate-300'
              "
              [routerLink]="tab.path"
              [queryParams]="tab.query"
              [attr.aria-current]="tab.active ? 'page' : null"
            >
              @if (tab.icon) {
                <mat-icon aria-hidden="true">{{ tab.icon }}</mat-icon>
              }
              {{ tab.name }}
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class TabsComponent implements AfterViewChecked {
  @Input({ required: true }) label = '';
  @Input({ required: true }) tabs: Tab[] = [];
  private seen = '';

  constructor(private element: ElementRef<HTMLElement>) {}

  /** In a phone they do not fit: the active one has to be seen. */
  ngAfterViewChecked(): void {
    const active = this.tabs.find((tab) => tab.active)?.name ?? '';
    if (active === this.seen) return;
    this.seen = active;
    const nav = this.element.nativeElement.querySelector('nav')!;
    const link = nav.querySelector<HTMLElement>('[aria-current]');
    if (!link) return;
    const { left, width } = link.getBoundingClientRect();
    nav.scrollLeft +=
      left - nav.getBoundingClientRect().left - (nav.clientWidth - width) / 2;
  }
}
