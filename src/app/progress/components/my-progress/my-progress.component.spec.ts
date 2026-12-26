import { ComponentFixture, TestBed } from '@angular/core/testing';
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
