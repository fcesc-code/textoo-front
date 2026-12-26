import { AnswerType } from 'src/app/activities-shared/models/Answer.dto';
import { checkSelections } from './play-select-text.check-utils';
import { reviewItems, reviewText } from './play-select-text.review-utils';

describe('activity-select-text > utils > review', () => {
  const TEXT = 'El gos <petit> borda\nEl gat dorm';
  const place = (words: string) => ({
    start: TEXT.indexOf(words),
    end: TEXT.indexOf(words) + words.length - 1,
  });
  const FRAGMENTS = ['gos', 'gat', 'petit>'].map((words, index) => ({
    ...place(words),
    index,
  }));
  const answers = checkSelections(
    ['El gos', 'gat', 'dorm'].map((words) => ({
      selected: words,
      ...place(words),
    })),
    FRAGMENTS
  );

  it('should say what was right, in the order of the text', () => {
    expect(reviewItems(TEXT, answers, FRAGMENTS)).toEqual([
      { value: AnswerType.INCORRECT, given: 'El gos', right: 'gos' },
      { value: AnswerType.UNANSWERED, given: '', right: 'petit>' },
      { value: AnswerType.CORRECT, given: 'gat', right: 'gat' },
      { value: AnswerType.INCORRECT, given: 'dorm', right: '' },
    ]);
  });

  it('should mark the whole text, with its signs and lines', () => {
    const page = document.createElement('div');
    page.innerHTML = reviewText(TEXT, answers, FRAGMENTS);
    const lines = Array.from(page.children, (line) => line.textContent);
    expect(lines.join('\n')).toBe(TEXT);
    const marked = (type: string) =>
      Array.from(page.querySelectorAll(`.bg-${type}-200`), (e) => e.textContent);
    expect(marked('emerald')).toEqual(['gat']);
    expect(marked('amber')).toEqual(['gos', 'petit>']);
    expect(marked('red')).toEqual(['El ', 'dorm']);
  });
});
