/** One activity of each kind, with two questions of five points. */
const common = (title, task) => ({
  title,
  task,
  language: 'ca',
  scores: { scorePerQuestion: 5, timeToComplete: 0 },
  keywords: [],
});
const place = (text, words) => ({
  start: text.indexOf(words),
  end: text.indexOf(words) + words.length - 1,
});

const ANIMALS = 'El gos borda fort. La rata menja formatge.';
const SENTENCES = ['El gat caça la rata.', 'La Mar va obrir la porta.'];
const VERBS = 'Ahir jo  al mercat. Avui ell  a casa.';

const option = (text, index, correct) => ({ text, index, correct });

export const ACTIVITIES = {
  best_option: {
    path: 'best-option-activities',
    body: {
      ...common('Tria el verb', 'Tria la forma verbal que toca'),
      text: VERBS,
      questions: [
        {
          id: '1',
          position: VERBS.indexOf('jo ') + 3,
          options: [option('vaig anar', 1, true), option('aniré', 2, false)],
        },
        {
          id: '2',
          position: VERBS.indexOf('ell ') + 4,
          options: [option('són', 1, false), option('és', 2, true)],
        },
      ],
    },
    right: ['vaig anar', 'és'],
    wrong: ['aniré', 'són'],
  },
  select_text: {
    path: 'select-text-activities',
    body: {
      ...common('Troba els animals', 'Selecciona els animals del text'),
      text: ANIMALS,
      positions: [
        { ...place(ANIMALS, 'gos'), index: 1 },
        { ...place(ANIMALS, 'rata'), index: 2 },
      ],
    },
    right: ['gos', 'rata'],
    wrong: ['fort', 'menja'],
  },
  transform_aspect: {
    path: 'transform-aspect-activities',
    body: {
      ...common('Canvia les frases', 'Transforma les frases a veu passiva'),
      text: SENTENCES.join('\n'),
      questions: [
        ['La rata és caçada pel gat.'],
        [
          'La porta va ser oberta per la Mar.',
          'La porta fou oberta per la Mar.',
        ],
      ].map((validSolutions, index) => ({
        ...place(SENTENCES.join('\n'), SENTENCES[index]),
        providedText: SENTENCES[index],
        validSolutions,
      })),
    },
    right: ['la rata és caçada pel gat', 'La porta fou oberta per la Mar.'],
    wrong: ['La rata caça el gat.', 'La porta obre la Mar.'],
  },
};

/** What nobody can see while a game is on. */
export const SOLUTIONS = /"correct"|positions|validSolutions|caçada/;
