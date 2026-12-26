import { Answer, AnswerType } from 'src/app/activities-shared/models/Answer.dto';
import { checkSelections } from './play-select-text.check-utils';

describe('activity-select-text > utils > checkSelections', () => {
  const FRAGMENTS = [
    { start: 0, end: 4, index: 1 },
    { start: 10, end: 14, index: 2 },
    { start: 20, end: 24, index: 3 },
  ];
  const count = (...places: [number, number][]) => {
    const answers = checkSelections(
      places.map(([start, end]) => ({ selected: 'x', start, end })),
      FRAGMENTS
    );
    return [
      AnswerType.CORRECT,
      AnswerType.INCORRECT,
      AnswerType.UNANSWERED,
    ].map((type) => answers.filter(({ value }) => value === type).length);
  };

  it('should count what is right and what is missing', () => {
    expect(count([0, 4], [10, 14], [20, 24])).toEqual([3, 0, 0]);
    expect(count([10, 14])).toEqual([1, 0, 2]);
    expect(count()).toEqual([0, 0, 3]);
  });

  it('should count as a mistake any other selection', () => {
    expect(count([6, 8])).toEqual([0, 1, 3]);
    expect(count([0, 4], [10, 14], [20, 24], [6, 8])).toEqual([3, 1, 0]);
  });

  it('should count once a fragment that is not selected exactly', () => {
    expect(count([0, 3])).toEqual([0, 1, 2]);
    expect(count([0, 6])).toEqual([0, 1, 2]);
    expect(count([12, 16])).toEqual([0, 1, 2]);
    expect(count([0, 24])).toEqual([0, 1, 0]);
  });

  it('should not repeat an id', () => {
    const wrong = [6, 16].map((start) => ({ selected: 'x', start, end: start }));
    const ids = checkSelections(wrong, FRAGMENTS).map(({ id }) => id);
    expect(new Set(ids).size).toBe(5);
  });

  it('should give percentages that add up to 100', () => {
    const data = {
      total: 3,
      pointsPerQuestion: 1,
      activityId: '1',
      userId: '1',
      answers: [],
    };
    const some = new Answer({ ...data, correct: 3, incorrect: 1, unanswered: 0 });
    expect(some.scores.rates).toEqual({
      answered: 1,
      correct: 0.75,
      incorrect: 0.25,
    });
    expect(some.scores.points.percent).toBe(1);
    // Without it, it is the rest, as in the other activities.
    const others = new Answer({ ...data, correct: 1, incorrect: 1 });
    expect(others.scores.questions.unanswered).toBe(1);
    expect(others.scores.rates.correct).toBeCloseTo(1 / 3);
  });
});
