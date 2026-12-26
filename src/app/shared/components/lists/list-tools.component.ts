import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { TagKind, tagName } from '../../constants/tags';
import { LocalStorageService } from '../../services/local-storage.service';
import { wordsOf } from '../../utils/highlight';
import { plain } from '../../utils/plain';
import { Chip } from './chips.component';

/** Something to filter by. */
export interface Facet<T> {
  name: string;
  label: string;
  kind?: TagKind;
  values: (item: T) => (string | undefined)[];
  /** Only yes or no: a button instead of a list. */
  flag?: string;
}

export interface Order<T> {
  id: string;
  name: string;
  compare: (a: T, b: T) => number;
}

export type View = 'cards' | 'table';
export const SIZES = [10, 20, 30];
const DEFAULT_SIZE = 20;
const SIZE_KEY = 'list-size';
const VIEW_KEY = 'list-view';

const simple = (text: string) => plain(text.trim());
const same = (a: string, b: string) => simple(a) === simple(b);

/**
 * The same search, filters, order and pages for all the lists. The list goes
 * inside, and shows `visible`.
 */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-list-tools',
  templateUrl: './list-tools.component.html',
  exportAs: 'listTools',
})
export class ListToolsComponent<T> implements OnInit, OnDestroy {
  @Input({ required: true }) items: T[] = [];
  /** Where the words are searched. */
  @Input({ required: true }) texts!: (item: T) => (string | undefined)[];
  /** One and more than one. */
  @Input({ required: true }) nouns: [string, string] = ['element', 'elements'];
  @Input() hint = '';
  @Input() facets: Facet<T>[] = [];
  /** The first one is the usual one. */
  @Input() orders: Order<T>[] = [];
  /** If it can be seen as cards and as a table. */
  @Input() views = false;
  /** Keeps what is chosen in the address, to find it when coming back. */
  @Input() remember = false;
  /** With fewer elements than these, the tools are not needed. */
  @Input() from = 0;
  /** To have more than one list in a page. */
  @Input() name = 'filter';
  readonly sizes = SIZES;
  readonly search = new FormControl('', { nonNullable: true });
  chosen: Record<string, string[]> = {};
  order = '';
  number = 1;
  size = DEFAULT_SIZE;
  view: View = 'cards';
  /** The filters, in a phone. */
  open = false;
  private changes?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storage: LocalStorageService,
    private element: ElementRef<HTMLElement>
  ) {}

  ngOnInit(): void {
    const size = Number(this.storage.get(SIZE_KEY));
    if (SIZES.includes(size)) this.size = size;
    if (this.storage.get(VIEW_KEY) === 'table') this.view = 'table';
    if (this.remember) {
      const { queryParamMap } = this.route.snapshot;
      this.search.setValue(queryParamMap.get('search') ?? '');
      this.order = queryParamMap.get('order') ?? '';
      this.number = Number(queryParamMap.get('page')) || 1;
      for (const { name } of this.facets) {
        this.chosen[name] = queryParamMap.getAll(name).filter(Boolean);
      }
    }
    this.changes = this.search.valueChanges.subscribe(() => this.changed());
  }

  ngOnDestroy(): void {
    this.changes?.unsubscribe();
  }

  get needed(): boolean {
    return this.items.length >= this.from;
  }

  /** If there is something to filter or to sort by. */
  get offered(): boolean {
    return (
      this.orders.length > 1 ||
      this.facets.some((facet) => this.options(facet).length > 1)
    );
  }

  /** Those of the search, to highlight them. */
  get words(): string[] {
    return wordsOf(this.search.value);
  }

  /** All those that pass the filters, in order. */
  get shown(): T[] {
    const { words } = this;
    const found = this.items.filter((item) => {
      const all = plain(this.texts(item).filter(Boolean).join(' '));
      return (
        words.every((word) => all.includes(word)) &&
        this.facets.every(({ name, values }) => {
          const wanted = this.chosenOf(name);
          return (
            !wanted.length ||
            values(item).some((v) => v && wanted.some((w) => same(w, v)))
          );
        })
      );
    });
    const order =
      this.orders.find(({ id }) => id === this.order) ?? this.orders[0];
    return order ? found.sort(order.compare) : found;
  }

  /** Those of this page. */
  get visible(): T[] {
    const start = (this.current - 1) * this.size;
    return this.shown.slice(start, start + this.size);
  }

  get pages(): number {
    return Math.max(1, Math.ceil(this.shown.length / this.size));
  }

  /** The filters can leave fewer pages than before. */
  get current(): number {
    return Math.min(Math.max(1, this.number), this.pages);
  }

  /** The first, the last and those around this one. A 0 is a jump. */
  get numbers(): number[] {
    const { pages, current } = this;
    const near = Array.from({ length: pages }, (_, i) => i + 1).filter(
      (n) => n === 1 || n === pages || Math.abs(n - current) <= 1
    );
    return near.flatMap((n, i) => (i && n - near[i - 1] > 1 ? [0, n] : [n]));
  }

  get filtered(): boolean {
    return !!this.words.length || !!this.chips.length;
  }

  get summary(): string {
    const total = this.shown.length;
    const noun = this.nouns[total === 1 ? 0 : 1];
    const start = (this.current - 1) * this.size + 1;
    const end = Math.min(total, start + this.size - 1);
    const range = this.pages > 1 ? `${start}–${end} de ${total}` : `${total}`;
    const all = this.filtered ? ` (de ${this.items.length} en total)` : '';
    return `${range} ${noun}${all}`;
  }

  get chips(): Chip[] {
    return this.facets.flatMap(({ name, label, kind = 'plain', flag }) =>
      this.chosenOf(name).map((value) => ({
        name,
        label: flag ?? label,
        kind,
        value: flag ? '' : value,
      }))
    );
  }

  chosenOf(name: string): string[] {
    return this.chosen[name] ?? [];
  }

  /** The different values, without repeating those that are the same. */
  options({ values, kind = 'plain' }: Facet<T>): string[] {
    const all = this.items.flatMap(values).filter((v): v is string => !!v?.trim());
    return [...new Map(all.map((value) => [simple(value), value])).values()].sort(
      (a, b) => tagName(kind, a).localeCompare(tagName(kind, b), 'ca')
    );
  }

  choose(name: string, values: string[]): void {
    this.chosen = { ...this.chosen, [name]: values };
    this.changed();
  }

  /** From a label of the list. */
  add(name: string, value: string): void {
    const facet = this.facets.find((other) => other.name === name);
    if (!facet) return;
    // As it is written in the options, to see there that it is chosen.
    const option = this.options(facet).find((other) => same(other, value));
    const chosen = this.chosenOf(name);
    if (option && !chosen.includes(option)) this.choose(name, [...chosen, option]);
  }

  remove({ name, value }: Chip): void {
    this.choose(name, value ? this.chosenOf(name).filter((v) => v !== value) : []);
  }

  clear(): void {
    this.chosen = {};
    this.search.setValue('');
  }

  sortBy(id: string): void {
    this.order = id;
    this.changed();
  }

  setSize(size: number): void {
    this.size = size;
    this.storage.set(SIZE_KEY, String(size));
    this.changed();
  }

  setView(view: View): void {
    this.view = view;
    this.storage.set(VIEW_KEY, view);
  }

  go(page: number): void {
    this.number = page;
    this.save();
    this.element.nativeElement.scrollIntoView?.({ block: 'start' });
  }

  private changed(): void {
    this.number = 1;
    this.save();
  }

  private save(): void {
    if (!this.remember) return;
    const lists = this.facets.map(({ name }) => {
      const chosen = this.chosenOf(name);
      return [name, chosen.length ? chosen : null];
    });
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: this.search.value || null,
        ...Object.fromEntries(lists),
        order: this.order || null,
        page: this.number > 1 ? this.number : null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
