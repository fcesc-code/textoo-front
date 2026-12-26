import { ReviewItem } from 'src/app/activities-shared/components/review/activity-review.component';
import { QuestionActivityTransformAspect } from 'src/app/activities-shared/models/ActivityTransformAspect.dto';
import { AnswerType } from 'src/app/activities-shared/models/Answer.dto';

export interface Sentence {
  text: string;
  solutions: string[];
}

/** As in the API: the capital letters and the punctuation do not count. */
export const plain = (text: string): string =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘´`]/g, "'")
    .replace(/[.,;:!?¡¿…«»"“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** `given` has what was written for each sentence. */
export function checkSentences(
  questions: QuestionActivityTransformAspect[],
  given: string[]
): ReviewItem[] {
  return questions.map(({ validSolutions }, i) => {
    const answer = plain(given[i] ?? '');
    const right = validSolutions.some((text) => plain(text) === answer);
    return {
      value: !answer
        ? AnswerType.UNANSWERED
        : right
        ? AnswerType.CORRECT
        : AnswerType.INCORRECT,
      // The page puts a full stop after it.
      given: (given[i] ?? '').trim().replace(/\.$/, ''),
      right: validSolutions.join(' / '),
    };
  });
}

/** The text of the activity has one sentence in each line. */
export function toText(sentences: Sentence[]) {
  let text = '';
  const questions = sentences.map((sentence, i) => {
    text += `${i ? '\n' : ''}${i + 1}. `;
    const start = text.length;
    text += sentence.text;
    return {
      start,
      // The last letter, included.
      end: text.length - 1,
      providedText: sentence.text,
      validSolutions: sentence.solutions,
    };
  });
  return { text, questions };
}
