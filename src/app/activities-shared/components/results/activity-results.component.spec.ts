import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivityResultsComponent } from './activity-results.component';

describe('activities-shared > components > ActivityResultsComponent', () => {
  it('should show the scores of the answer', () => {
    TestBed.configureTestingModule({
      declarations: [ActivityResultsComponent],
      schemas: [NO_ERRORS_SCHEMA],
    });
    const fixture = TestBed.createComponent(ActivityResultsComponent);
    fixture.componentInstance.answer = {
      questions: {
        total: 40,
        correct: 31,
        incorrect: 7,
        answered: 38,
        unanswered: 2,
      },
      rates: { correct: 0.775, incorrect: 0.175, answered: 0.95 },
      points: { total: 200, scored: 155 },
    } as any;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('31');
    expect(fixture.nativeElement.textContent).toContain('7');
  });
});
