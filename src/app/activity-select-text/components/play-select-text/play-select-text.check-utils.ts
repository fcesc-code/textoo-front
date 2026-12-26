import {
  AnswerOption,
  AnswerType,
} from 'src/app/activities-shared/models/Answer.dto';
import { Position, TextSelection } from '../../models/ActivitySelectText.dto';

/**
 * A selection is right only when it is exactly a fragment. A fragment is
 * unanswered when no selection touches it, so a selection that is too long or
 * too short is one mistake, not two.
 */
export function checkSelections(
  selections: TextSelection[],
  fragments: Position[]
): AnswerOption[] {
  let nextId = fragments.length;
  const answers = selections.map(({ selected, start, end }): AnswerOption => {
    const fragment = fragments.find((f) => f.start === start && f.end === end);
    return {
      id: String(fragment ? fragment.index : ++nextId),
      selected,
      value: fragment ? AnswerType.CORRECT : AnswerType.INCORRECT,
      position: { start, end },
    };
  });
  const unanswered = fragments
    .filter((f) => !selections.some((s) => s.start <= f.end && s.end >= f.start))
    .map(
      ({ index, start, end }): AnswerOption => ({
        id: String(index),
        selected: '',
        value: AnswerType.UNANSWERED,
        position: { start, end },
      })
    );
  return [...answers, ...unanswered];
}
