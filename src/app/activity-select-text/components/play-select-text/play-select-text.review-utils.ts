import {
  AnswerOption,
  AnswerType,
} from 'src/app/activities-shared/models/Answer.dto';
import { ReviewItem } from 'src/app/activities-shared/components/review/activity-review.component';
import { mark } from 'src/app/activities-shared/components/review/review.marks';
import { escapeHtml } from 'src/app/shared/utils/escape-html';
import { Position } from '../../models/ActivitySelectText.dto';

type Place = { start: number; end: number };
const touch = (a: Place, b: Place) => a.start <= b.end && a.end >= b.start;
const words = (text: string, { start, end }: Place) =>
  text.slice(start, end + 1);

/** In the order of the text. */
export function reviewItems(
  text: string,
  answers: AnswerOption[],
  fragments: Position[]
): ReviewItem[] {
  return [...answers]
    .sort((a, b) => a.position!.start - b.position!.start)
    .map(({ value, position }) => ({
      value,
      given:
        value === AnswerType.UNANSWERED ? '' : words(text, position!),
      right: fragments
        .filter((fragment) => touch(fragment, position!))
        .map((fragment) => words(text, fragment))
        .join(' / '),
    }));
}

/** The text with the fragments, and with what was selected out of them. */
export function reviewText(
  text: string,
  answers: AnswerOption[],
  fragments: Position[]
): string {
  const right = answers.filter(({ value }) => value === AnswerType.CORRECT);
  const wrong = answers.filter(({ value }) => value === AnswerType.INCORRECT);
  const typeAt = (place: number) => {
    const here = { start: place, end: place };
    const has = (list: Place[]) => list.some((item) => touch(item, here));
    if (has(right.map(({ position }) => position!))) return 'right';
    if (has(fragments)) return 'missing';
    return has(wrong.map(({ position }) => position!)) ? 'wrong' : null;
  };

  let start = 0;
  return text
    .split('\n')
    .map((line) => {
      let html = '';
      let from = 0;
      for (let i = 1; i <= line.length; i++) {
        const type = typeAt(start + from);
        if (i < line.length && typeAt(start + i) === type) continue;
        const piece = line.slice(from, i);
        html += type ? mark(type, piece) : escapeHtml(piece);
        from = i;
      }
      start += line.length + 1;
      return `<p>${html}</p>`;
    })
    .join('');
}
