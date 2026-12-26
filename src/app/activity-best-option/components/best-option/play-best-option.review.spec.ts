import { AnswerType } from 'src/app/activities-shared/models/Answer.dto';
import {
  checkOptions,
  reviewItems,
  reviewText,
} from './play-best-option.review-utils';

describe('activity-best-option > utils > review', () => {
  const question = (id: string, position: number) => ({
    id,
    position,
    options: [
      { text: 'a < b', correct: false, index: 1 },
      { text: `right "${id}"`, correct: true, index: 2 },
    ],
  });
  const TEXT = '<p>One two three</p>';
  const QUESTIONS = [question('1', 6), question('2', 10), question('3', 16)];
  const chosen = new Map([
    ['1', 1],
    ['2', 0],
    ['3', -1],
  ]);
  const answers = checkOptions(QUESTIONS, chosen);
  const items = reviewItems(QUESTIONS, answers);

  it('should check each question by the option, not by its text', () => {
    expect(answers).toEqual([
      { id: '1', selected: '2', value: AnswerType.CORRECT },
      { id: '2', selected: '1', value: AnswerType.INCORRECT },
      { id: '3', selected: '0', value: AnswerType.UNANSWERED },
    ]);
  });

  it('should say what was chosen and what was right', () => {
    expect(items.map(({ given, right }) => [given, right])).toEqual([
      ['right "1"', 'right "1"'],
      ['a < b', 'right "2"'],
      ['', 'right "3"'],
    ]);
  });

  it('should write the answers in the text', () => {
    const page = document.createElement('div');
    page.innerHTML = reviewText(TEXT, QUESTIONS, items);
    expect(page.textContent!.replace(/\s+/g, ' ')).toBe(
      'One (1) right "1" two (2) a < b right "2" three (3) right "3" '
    );
    expect(page.querySelectorAll('.bg-red-200').length).toBe(1);
  });
});
