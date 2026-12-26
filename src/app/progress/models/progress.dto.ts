/** What the API says about a group of results. */
export interface Totals {
  played: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  /** From 0 to 100, or null when there are no answers. */
  accuracy: number | null;
  seconds: number;
}

export interface Week extends Totals {
  /** Its Monday, as 2026-12-21. */
  week: string;
}

export interface TypeTotals extends Totals {
  type: string;
}

export interface ActivityTotals extends Totals {
  activity: string;
  title: string;
  type: string;
  people: number;
  first: number | null;
  last: number | null;
  lastPlayed: string;
}

interface Overview {
  totals: Totals;
  trend: { recent: number | null; previous: number | null };
  weeks: Week[];
}

export interface StuckQuestion {
  activity: string;
  title: string;
  type: string;
  question: string;
  right: string;
  given: string | null;
  failed: number;
}

export interface PlayedTotals extends ActivityTotals {
  keywords: string[];
}

export interface MyProgress extends Overview {
  /** All those that there are, also when the rest is only of one. */
  languages: string[];
  types: TypeTotals[];
  activities: PlayedTotals[];
  stuck: StuckQuestion[];
  recent: {
    activity: string;
    title: string;
    type: string;
    played: string;
    game: boolean;
    accuracy: number | null;
    points: number;
    maxPoints: number;
  }[];
}

export interface QuestionTotals {
  activity: string;
  title: string;
  question: string;
  right: string;
  answered: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  accuracy: number;
  mistakes: { given: string; times: number }[];
}

export interface StudentsResults extends Overview {
  people: number;
  types: TypeTotals[];
  activities: ActivityTotals[];
  hardest: QuestionTotals[];
}

export interface StudentsActivity extends Overview {
  title: string;
  type: string;
  people: number;
  questions: QuestionTotals[];
}
