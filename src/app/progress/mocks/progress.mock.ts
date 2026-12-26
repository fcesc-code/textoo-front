import {
  MyProgress,
  QuestionTotals,
  StudentsActivity,
  StudentsResults,
  Totals,
} from '../models/progress.dto';

export const NO_TOTALS: Totals = {
  played: 0,
  correct: 0,
  incorrect: 0,
  unanswered: 0,
  accuracy: null,
  seconds: 0,
};
const TOTALS: Totals = {
  played: 2,
  correct: 6,
  incorrect: 3,
  unanswered: 1,
  accuracy: 60,
  seconds: 130,
};
const ACTIVITY = {
  ...TOTALS,
  activity: 'a1',
  title: 'Els animals',
  type: 'best_option',
  people: 2,
  first: 40,
  last: 80,
  lastPlayed: '2026-12-22T10:00:00.000Z',
};
const OVERVIEW = {
  totals: TOTALS,
  trend: { recent: 80, previous: 60 },
  weeks: [
    { week: '2026-12-14', ...NO_TOTALS },
    { week: '2026-12-21', ...TOTALS },
  ],
};
const QUESTION: QuestionTotals = {
  activity: 'a1',
  title: 'Els animals',
  question: '1',
  right: 'gat',
  answered: 4,
  correct: 1,
  incorrect: 3,
  unanswered: 0,
  accuracy: 25,
  mistakes: [{ given: 'gos', times: 3 }],
};

export const MOCK_PROGRESS: MyProgress = {
  ...OVERVIEW,
  languages: ['ca', 'en'],
  types: [{ type: 'best_option', ...TOTALS }],
  activities: [{ ...ACTIVITY, keywords: ['natura'] }],
  stuck: [
    {
      activity: 'a1',
      title: 'Els animals',
      type: 'best_option',
      question: '1',
      right: 'gat',
      given: 'gos',
      failed: 2,
    },
  ],
  recent: [
    {
      activity: 'a1',
      title: 'Els animals',
      type: 'best_option',
      played: '2026-12-22T10:00:00.000Z',
      game: false,
      accuracy: 80,
      points: 8,
      maxPoints: 10,
    },
  ],
};

export const MOCK_STUDENTS: StudentsResults = {
  ...OVERVIEW,
  people: 2,
  types: [{ type: 'best_option', ...TOTALS }],
  activities: [ACTIVITY],
  hardest: [QUESTION],
};

export const MOCK_STUDENTS_ACTIVITY: StudentsActivity = {
  ...OVERVIEW,
  title: 'Els animals',
  type: 'best_option',
  people: 2,
  questions: [QUESTION],
};
