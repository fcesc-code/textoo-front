import { TestBed } from '@angular/core/testing';
import { GroupResultsComponent } from './group-results.component';

describe('group-sync > components > GroupResultsComponent', () => {
  it('should show the averages and the leaderboard', () => {
    TestBed.configureTestingModule({ declarations: [GroupResultsComponent] });
    const fixture = TestBed.createComponent(GroupResultsComponent);
    fixture.componentInstance.groupScores = {
      average: { correct: 50, incorrect: 25, answered: 75, unanswered: 25.5 },
      points: { average: 10, highest: 15 },
      participants: 2,
      leaderboard: [
        { userId: 'b', userAlias: 'Biel', points: 15 },
        { userId: 'a', userAlias: 'Anna', points: 5 },
      ],
    };
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.textContent).toMatch(/Sense resposta\s*26 %/);
    const players = Array.from(element.querySelectorAll('li'));
    expect(
      players.map((li) => li.textContent?.replace(/\s+/g, ' ').trim())
    ).toEqual(['1. Biel15 punts', '2. Anna5 punts']);
  });
});
