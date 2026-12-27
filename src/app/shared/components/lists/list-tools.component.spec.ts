import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { SharedModule } from '../../shared.module';
import { Facet, ListToolsComponent, Order } from './list-tools.component';

interface Item {
  title: string;
  type: string;
  tags: string[];
  star?: boolean;
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <app-list-tools
      #list="listTools"
      [items]="items"
      [texts]="texts"
      [nouns]="['cosa', 'coses']"
      [facets]="facets"
      [orders]="orders"
      [views]="true"
      [remember]="true"
    >
      @for (item of list.visible; track item.title) {
        <h2>
          <app-highlight
            [text]="item.title"
            [words]="list.words"
          ></app-highlight>
        </h2>
      }
    </app-list-tools>
  `,
})
class ListPage {
  items: Item[] = [];
  readonly texts = ({ title, tags }: Item) => [title, ...tags];
  readonly facets: Facet<Item>[] = [
    { name: 'type', label: 'Tipus', kind: 'type', values: (i) => [i.type] },
    { name: 'tag', label: 'Etiqueta', kind: 'keyword', values: (i) => i.tags },
    {
      name: 'star',
      label: 'Preferides',
      flag: 'Preferides',
      values: (i) => [i.star ? 'yes' : undefined],
    },
  ];
  readonly orders: Order<Item>[] = [
    { id: 'title', name: 'Títol', compare: (a, b) => (a.title < b.title ? -1 : 1) },
    { id: 'back', name: 'Al revés', compare: (a, b) => (a.title < b.title ? 1 : -1) },
  ];
}

describe('shared > components > ListToolsComponent', () => {
  let fixture: ComponentFixture<ListPage>;
  let element: HTMLElement;
  let navigate: jasmine.Spy;
  const ITEMS: Item[] = [
    { title: 'Els pronoms fèbles', type: 'best_option', tags: ['Gramàtica'], star: true },
    { title: 'Els animals', type: 'select_text', tags: ['natura', 'gramàtica '] },
    { title: 'The animals', type: 'transform_aspect', tags: ['natura'] },
  ];
  const many = (length: number): Item[] =>
    Array.from({ length }, (_, i) => ({
      title: `Cosa ${String(i + 1).padStart(3, '0')}`,
      type: 'best_option',
      tags: [],
    }));
  const start = (items = ITEMS, query: object = {}) => {
    TestBed.configureTestingModule({
      declarations: [ListPage],
      imports: [SharedModule, RouterTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap(query) } },
        },
      ],
    });
    navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(ListPage);
    fixture.componentInstance.items = items;
    element = fixture.nativeElement;
    fixture.detectChanges();
  };
  const titles = () => {
    fixture.detectChanges();
    return Array.from(element.querySelectorAll('h2'), (h) =>
      h.textContent!.trim()
    );
  };
  const press = (name: string) => {
    fixture.detectChanges();
    const found = Array.from(element.querySelectorAll('button')).find(
      (button) =>
        (button.getAttribute('aria-label') ?? button.textContent)!
          // The icons are words of their font.
          .replace(/expand_more|expand_less|table_rows|\s+/g, ' ')
          .trim() === name
    );
    if (!found) throw new Error(`There is no ${name}`);
    found.click();
    fixture.detectChanges();
  };
  const write = (text: string) => {
    const search = element.querySelector<HTMLInputElement>('#filterSearch')!;
    search.value = text;
    search.dispatchEvent(new Event('input'));
  };
  const tick = (facet: string, value: string) => {
    element
      .querySelector<HTMLElement>(`#filter-${facet}-options [value="${value}"]`)!
      .click();
    fixture.detectChanges();
  };
  const status = () =>
    element.querySelector('[role=status]')!.textContent!.trim();
  const list = () =>
    fixture.debugElement.children[0].componentInstance as ListToolsComponent<Item>;

  beforeEach(() => localStorage.clear());
  afterAll(() => localStorage.clear());

  it('should search without accents and mark what it finds', () => {
    start();
    write('FEBLES pronoms');
    expect(titles()).toEqual(['Els pronoms fèbles']);
    const marks = Array.from(element.querySelectorAll('mark'), (m) => m.textContent);
    expect(marks).toEqual(['pronoms', 'fèbles']);
    expect(status()).toBe('1 cosa (de 3 en total)');
  });

  it('should choose more than one value, with a chip for each one', () => {
    start();
    press('Tipus');
    tick('type', 'select_text');
    tick('type', 'best_option');
    expect(titles()).toEqual(['Els animals', 'Els pronoms fèbles']);
    expect(navigate.calls.mostRecent().args[1].queryParams.type).toEqual([
      'select_text',
      'best_option',
    ]);
    press('Treure el filtre Tipus: triar opció');
    expect(titles()).toEqual(['Els animals']);
    press('Preferides');
    expect(titles()).toEqual([]);
    expect(element.querySelector('#noResults')).not.toBeNull();
    press('Treure els filtres');
    expect(titles().length).toBe(3);
    expect(element.querySelector('#clearFilters')).toBeNull();
  });

  it('should offer once the values that are the same', () => {
    start();
    list().add('tag', 'GRAMATICA');
    expect(titles()).toEqual(['Els animals', 'Els pronoms fèbles']);
    expect(element.querySelectorAll('#filter-tag-options input').length).toBe(2);
    expect(element.querySelectorAll('app-chips li').length).toBe(2);
  });

  it('should show 20 in each page, or as many as somebody wants', () => {
    start(many(45));
    expect(titles().length).toBe(20);
    expect(status()).toBe('1–20 de 45 coses');
    press('Pàgina 3');
    expect(titles()[0]).toBe('Cosa 041');
    expect(status()).toBe('41–45 de 45 coses');
    expect(navigate.calls.mostRecent().args[1].queryParams.page).toBe(3);
    const size = element.querySelector<HTMLSelectElement>('#filterSize')!;
    size.value = '10';
    size.dispatchEvent(new Event('change'));
    expect(titles().length).toBe(10);
    expect(list().numbers).toEqual([1, 2, 0, 5]);
    write('044');
    expect(titles()).toEqual(['Cosa 044']);
    expect(element.querySelector('nav')).toBeNull();
  });

  it('should remember how the lists are seen', () => {
    start();
    press('Taula');
    list().setSize(30);
    TestBed.resetTestingModule();
    start();
    expect([list().view, list().size]).toEqual(['table', 30]);
  });

  it('should open as the address says', () => {
    start(many(45), { search: 'cosa', order: 'back', page: '2' });
    expect(titles()[0]).toBe('Cosa 025');
    TestBed.resetTestingModule();
    start(ITEMS, { type: ['best_option', 'select_text'] });
    expect(titles().length).toBe(2);
  });

  it('should close the options with the keyboard', () => {
    start();
    press('Tipus');
    const button = element.querySelector('#filter-type')!;
    expect(button.getAttribute('aria-expanded')).toBe('true');
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    fixture.detectChanges();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(button);
  });
});
