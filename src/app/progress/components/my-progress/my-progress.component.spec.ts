import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { MOCK_PROGRESS, NO_TOTALS } from '../../mocks/progress.mock';
import { ProgressModule } from '../../progress.module';
import { ResultsService } from '../../services/results.service';
import { MyProgressComponent } from './my-progress.component';

describe('progress > components > MyProgressComponent', () => {
  let fixture: ComponentFixture<MyProgressComponent>;
  const service = jasmine.createSpyObj('ResultsService', ['mine']);
  const page = () => {
    fixture = TestBed.createComponent(MyProgressComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };
  const text = (element: HTMLElement) =>
    element.textContent!.replace(/\s+/g, ' ');

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProgressModule, RouterTestingModule],
      providers: [{ provide: ResultsService, useValue: service }],
    });
  });

  it('should show the progress', () => {
    service.mine.and.returnValue(of(MOCK_PROGRESS));
    const element = page();
    const shown = text(element);
    expect(shown).toContain('60 %');
    expect(shown).toContain('20 punts més');
    expect(shown).toContain('6 bones (60 %)');
    expect(shown).toContain('3 errors (30 %)');
    expect(shown).toContain('Triar opció'.toLowerCase());
    expect(shown).toContain('La resposta bona és gat, i vas respondre «gos».');
    const link = element.querySelector('a[aria-label^=Practicar]')!;
    expect(link.getAttribute('href')).toBe('/activity/best_option/play/a1');
  });

  it('should show each week also in a table and with words', () => {
    service.mine.and.returnValue(of(MOCK_PROGRESS));
    const element = page();
    const weeks = Array.from(
      element.querySelectorAll('app-week-chart [role=img]'),
      (week) => week.getAttribute('aria-label')
    );
    expect(weeks).toEqual([
      'Setmana del 14/12/2026: sense resultats',
      "Setmana del 21/12/2026: 60 % d'encerts, 2 vegades",
    ]);
    expect(element.querySelectorAll('app-week-chart tbody tr').length).toBe(2);
  });

  it('should show one language or all of them', () => {
    service.mine.and.returnValue(of(MOCK_PROGRESS));
    const element = page();
    expect(service.mine.calls.mostRecent().args).toEqual([[]]);
    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    element
      .querySelector<HTMLElement>('#language-options [value=en]')!
      .click();
    expect(service.mine.calls.mostRecent().args).toEqual([['en']]);
    expect(navigate.calls.first().args[1]!.queryParams).toEqual({
      language: ['en'],
    });
    fixture.detectChanges();
    element
      .querySelector<HTMLElement>('[aria-label="Treure el filtre Idioma: Anglès"]')!
      .click();
    expect(service.mine.calls.mostRecent().args).toEqual([[]]);
  });

  it('should sort the activities and filter them by a tag', () => {
    const [first] = MOCK_PROGRESS.activities;
    const other = {
      ...first,
      activity: 'a2',
      title: 'Els verbs',
      accuracy: 90,
      keywords: ['verbs'],
      lastPlayed: '2026-12-01T10:00:00.000Z',
    };
    const activities = [first, other];
    service.mine.and.returnValue(of({ ...MOCK_PROGRESS, activities }));
    const element = page();
    const titles = () =>
      Array.from(
        element.querySelectorAll('[aria-labelledby=activities] tbody a'),
        (link) => link.textContent!.trim()
      );
    expect(titles()).toEqual(['Els animals', 'Els verbs']);
    const order = element.querySelector<HTMLSelectElement>('#mineOrder')!;
    order.value = 'best';
    order.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(titles()).toEqual(['Els verbs', 'Els animals']);
    element
      .querySelector<HTMLElement>('#mine-keyword-options [value=natura]')!
      .click();
    fixture.detectChanges();
    expect(titles()).toEqual(['Els animals']);
  });

  it('should invite to play when there is nothing yet', () => {
    service.mine.and.returnValue(of({ ...MOCK_PROGRESS, totals: NO_TOTALS }));
    const element = page();
    expect(text(element)).toContain('Encara no has acabat cap activitat');
    expect(element.querySelector('app-week-chart')).toBeNull();
  });

  it('should say why it cannot be shown', () => {
    service.mine.and.returnValue(throwError(() => new Error('no')));
    expect(page().querySelector('[role=alert]')).not.toBeNull();
  });
});
