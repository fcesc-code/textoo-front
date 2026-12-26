import { AnswerType } from 'src/app/activities-shared/models/Answer.dto';
import { checkSentences, toText } from './sentences';

describe('activity-transform-aspect > sentences', () => {
  const question = (...validSolutions: string[]) => ({
    start: 0,
    end: 1,
    providedText: 'x',
    validSolutions,
  });
  const check = (given: string, ...solutions: string[]) =>
    checkSentences([question(...solutions)], [given])[0].value;

  it('should accept any of the solutions', () => {
    const solutions = ["L'home va ser vist.", 'Fou vist, l’home.'];
    for (const given of [
      "L'home va ser vist.",
      ' l’home  va ser vist ',
      "Fou vist l'home",
    ]) {
      expect(check(given, ...solutions)).toBe(AnswerType.CORRECT);
    }
    expect(check('Fou vist', ...solutions)).toBe(AnswerType.INCORRECT);
    // The accents count.
    expect(check('es', 'és')).toBe(AnswerType.INCORRECT);
    expect(check(' . ', ...solutions)).toBe(AnswerType.UNANSWERED);
  });

  it('should write the text with the place of each sentence', () => {
    const sentences = ['Un gat.', 'Dos gossos.'].map((text) => ({
      text,
      solutions: ['x'],
    }));
    const { text, questions } = toText(sentences);
    expect(text).toBe('1. Un gat.\n2. Dos gossos.');
    expect(
      questions.map(({ start, end }) => text.slice(start, end + 1))
    ).toEqual(['Un gat.', 'Dos gossos.']);
  });
});
