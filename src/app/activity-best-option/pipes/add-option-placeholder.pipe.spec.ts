import { AddPlaceholderPipe } from './add-option-placeholder.pipe';
import { PLACEHOLDER } from './add-option.marks';
import { Question_ActivityBestOption } from '../models/ActivityBestOption.dto';

describe('activity-best-option > pipes > AddPlaceholder', () => {
  let pipe: AddPlaceholderPipe;
  const TEST = 'test';
  const MOCK_TEXT = `<p>Duia pantalons curts, és a dir, que no encara els dotze anys.</p><p>S'han suspès tots els vols la boira.</p><p>Proposem un enfocament les polítiques de mercat.</p><p>A la nit podríem fer peix de carn.</p><p> plovia, vam jugar el partit.</p><p> estalviat, ara no té més diners que el sou.</p>`;
  const MOCK_QUESTIONS: Question_ActivityBestOption[] = [
    {
      id: '1',
      position: 41,
      options: [
        { text: 'hauria fet', correct: false, index: 1 },
        { text: 'devia haver fet', correct: true, index: 2 },
      ],
    },
    {
      id: '2',
      position: 97,
      options: [
        { text: 'degut a', correct: false, index: 1 },
        { text: 'a causa de', correct: true, index: 2 },
      ],
    },
    {
      id: '3',
      position: 136,
      options: [
        { text: 'en base a', correct: false, index: 1 },
        { text: 'a partir de', correct: true, index: 2 },
      ],
    },
    {
      id: '4',
      position: 194,
      options: [
        { text: 'enlloc', correct: false, index: 1 },
        { text: 'en lloc de', correct: true, index: 2 },
      ],
    },
    {
      id: '5',
      position: 210,
      options: [
        { text: 'Malgrat', correct: false, index: 1 },
        { text: 'Malgrat que', correct: true, index: 2 },
      ],
    },
    {
      id: '6',
      position: 246,
      options: [
        { text: 'Al no haver', correct: false, index: 1 },
        { text: 'Com que no ha', correct: true, index: 2 },
      ],
    },
  ];

  beforeEach(() => {
    pipe = new AddPlaceholderPipe();
  });

  // TEST1: pipe should be instantiated with no errors
  it(`${TEST} 1 > should create an instance`, () => {
    expect(pipe).toBeTruthy();
  });

  // TEST2: pipe should return a parsed text
  it(`${TEST} 2 > should return a parsed text`, () => {
    const TEXT = `<p>Duia pantalons curts, és a dir, que no${PLACEHOLDER.PREFIX}1${PLACEHOLDER.SUFFIX} encara els dotze anys.</p><p>S'han suspès tots els vols${PLACEHOLDER.PREFIX}2${PLACEHOLDER.SUFFIX} la boira.</p><p>Proposem un enfocament${PLACEHOLDER.PREFIX}3${PLACEHOLDER.SUFFIX} les polítiques de mercat.</p><p>A la nit podríem fer peix${PLACEHOLDER.PREFIX}4${PLACEHOLDER.SUFFIX} de carn.</p><p>${PLACEHOLDER.PREFIX}5${PLACEHOLDER.SUFFIX} plovia, vam jugar el partit.</p><p>${PLACEHOLDER.PREFIX}6${PLACEHOLDER.SUFFIX} estalviat, ara no té més diners que el sou.</p>`;

    const EXPECTED = TEXT.trim();
    const RESULT = pipe.transform(MOCK_TEXT, MOCK_QUESTIONS);
    expect(RESULT).toEqual(EXPECTED);
  });
});
