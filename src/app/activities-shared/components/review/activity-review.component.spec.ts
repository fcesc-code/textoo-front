import { TestBed } from '@angular/core/testing';
import { AnswerType } from '../../models/Answer.dto';
import { ActivityReviewComponent } from './activity-review.component';

describe('activities-shared > components > ActivityReviewComponent', () => {
  it('should say what was right for each answer', () => {
    TestBed.configureTestingModule({ declarations: [ActivityReviewComponent] });
    const fixture = TestBed.createComponent(ActivityReviewComponent);
    fixture.componentInstance.items = [
      { value: AnswerType.CORRECT, given: 'a causa de', right: 'a causa de' },
      { value: AnswerType.INCORRECT, given: 'degut a', right: 'a causa de' },
      { value: AnswerType.INCORRECT, given: 'fort', right: '' },
      { value: AnswerType.UNANSWERED, given: '', right: 'en lloc' },
    ];
    fixture.detectChanges();
    const lines = Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('li')
    ).map((line) => line.textContent!.replace(/:\s*/, ': ').replace(/\s+/g, ' ').trim());
    expect(lines).toEqual([
      '✓ Bé: a causa de',
      '✗ Error: degut a. La resposta bona és a causa de',
      "✗ Error: fort. Això no s'havia de marcar.",
      '○ Omesa: la resposta bona és en lloc',
    ]);
  });
});
