import {
  AnswerOption,
  AnswerType,
} from 'src/app/activities-shared/models/Answer.dto';
import { ReviewItem } from 'src/app/activities-shared/components/review/activity-review.component';
import { mark } from 'src/app/activities-shared/components/review/review.marks';
import { Question_ActivityBestOption } from '../../models/ActivityBestOption.dto';

/** `chosen` has the place of the option chosen in each question, from 0. */
export function checkOptions(
  questions: Question_ActivityBestOption[],
  chosen: Map<string, number>
): AnswerOption[] {
  return questions.map(({ id, options }) => {
    const option = options[chosen.get(id) ?? -1];
    const right = option?.correct ? AnswerType.CORRECT : AnswerType.INCORRECT;
    return {
      id,
      selected: String(option?.index ?? 0),
      value: option ? right : AnswerType.UNANSWERED,
    };
  });
}

/** As in the API: choosing without knowing gives nothing on average. */
export function penaltyOf(
  questions: Question_ActivityBestOption[],
  answers: AnswerOption[]
): number {
  return questions.reduce((sum, { options }, i) => {
    if (answers[i].value !== AnswerType.INCORRECT) return sum;
    const right = options.filter(({ correct }) => correct).length;
    return sum + right / (options.length - right);
  }, 0);
}

export function reviewItems(
  questions: Question_ActivityBestOption[],
  answers: AnswerOption[]
): ReviewItem[] {
  return questions.map(({ options }, i) => ({
    value: answers[i].value,
    given:
      options.find(({ index }) => String(index) === answers[i].selected)
        ?.text || '',
    right: options
      .filter(({ correct }) => correct)
      .map(({ text }) => text)
      .join(' / '),
  }));
}

/** The text with what was chosen, and with what was right. */
export function reviewText(
  text: string,
  questions: Question_ActivityBestOption[],
  items: ReviewItem[]
): string {
  let pointer = 0;
  let html = '';
  questions.forEach(({ id, position }, i) => {
    const { value, given, right } = items[i];
    const answer = {
      [AnswerType.CORRECT]: () => mark('right', given),
      [AnswerType.INCORRECT]: () =>
        `${mark('wrong', given)} ${mark('missing', right)}`,
      [AnswerType.UNANSWERED]: () => mark('missing', right),
    }[value]();
    html += `${text.slice(pointer, position)} <em>(${id})</em> ${answer} `;
    pointer = position;
  });
  return html + text.slice(pointer);
}
