import { TestBed } from '@angular/core/testing';
import { ProgressChartsModule } from 'src/app/progress/progress-charts.module';
import { AnswerScores } from '../../models/Answer.dto';
import { ActivityResultsComponent } from './activity-results.component';

describe('activities-shared > components > ActivityResultsComponent', () => {
  it('should show the scores of the answer', () => {
    TestBed.configureTestingModule({
      declarations: [ActivityResultsComponent],
      imports: [ProgressChartsModule],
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

  it('should celebrate only the points that are left', () => {
    const results = new ActivityResultsComponent();
    const pictureOf = (percent: number) => {
      results.answer = { points: { percent } } as AnswerScores;
      return results.picture;
    };
    expect(pictureOf(1)).toContain('awards');
    expect(pictureOf(0.5)).toContain('well_done');
    expect(pictureOf(0)).toContain('faq');
  });
});
