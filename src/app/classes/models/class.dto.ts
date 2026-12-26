import {
  ActivityTotals,
  MyProgress,
  QuestionTotals,
  Totals,
  TypeTotals,
  Week,
} from 'src/app/progress/models/progress.dto';

export interface ClassesList {
  teaching: {
    _id: string;
    name: string;
    code: string;
    members: number;
    activities: number;
  }[];
  attending: {
    _id: string;
    name: string;
    teacher: string;
    activities: number;
  }[];
}

interface ClassActivity {
  activity: string;
  title: string;
  type: string;
  played: number;
}

/** What a student sees of a class. */
export interface AttendedClass {
  _id: string;
  name: string;
  teacher: string;
  activities: (ClassActivity & { last: number | null })[];
}

export interface ClassGame {
  code: string;
  title: string;
  activityTitle: string;
  start: string;
  /** In seconds. Without a limit, 0. */
  maxTime: number;
  closed: boolean;
}

export interface Student {
  user: string;
  alias: string;
  joined: string;
  played: number;
  accuracy: number | null;
  /** How many different activities. */
  done: number;
  lastPlayed: string | null;
}

/** What the teacher sees of a class. */
export interface TaughtClass {
  _id: string;
  name: string;
  code: string;
  totals: Totals;
  trend: MyProgress['trend'];
  weeks: Week[];
  types: TypeTotals[];
  hardest: QuestionTotals[];
  activities: (ClassActivity & { people: number; accuracy: number | null })[];
  students: Student[];
}

export interface StudentProgress {
  alias: string;
  className: string;
  totals: Totals;
  trend: MyProgress['trend'];
  weeks: Week[];
  types: TypeTotals[];
  activities: ActivityTotals[];
  stuck: MyProgress['stuck'];
}
