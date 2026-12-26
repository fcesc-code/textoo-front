import {
  ActivityTotals,
  MyProgress,
  QuestionTotals,
  Totals,
  TypeTotals,
  Week,
} from 'src/app/progress/models/progress.dto';

/** What the teacher says about a class. */
export interface ClassInput {
  name: string;
  subject: string;
  /** Such as 2026-2027. */
  course: string;
  /** With two letters, such as ES. */
  country: string;
}

export interface ClassesList {
  teaching: (Partial<ClassInput> & {
    _id: string;
    name: string;
    created?: string;
    code: string;
    members: number;
    activities: number;
  })[];
  attending: (Partial<ClassInput> & {
    _id: string;
    name: string;
    teacher: string;
    activities: number;
  })[];
}

interface ClassActivity {
  activity: string;
  title: string;
  type: string;
  played: number;
  /** When the teacher put it in the class. The oldest ones do not know it. */
  assigned?: string | null;
  /** If it counts for the mark. */
  gradable?: boolean;
}

/** What a student sees of a class. */
export interface AttendedClass extends Partial<ClassInput> {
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
  gradable?: boolean;
  assigned?: string | null;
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
export interface TaughtClass extends Partial<ClassInput> {
  _id: string;
  name: string;
  code: string;
  created?: string;
  totals: Totals;
  trend: MyProgress['trend'];
  weeks: Week[];
  types: TypeTotals[];
  hardest: QuestionTotals[];
  activities: (ClassActivity & {
    people: number;
    accuracy: number | null;
    lastPlayed?: string | null;
  })[];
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

/** An activity or a game, with what each student got. The marks go up to 10. */
export interface ReportItem {
  kind: 'activity' | 'game';
  id: string;
  title: string;
  type: string;
  gradable: boolean;
  assigned: string | null;
  /** A game that has not finished yet: it does not count. */
  pending: boolean;
  done: number;
  average: number | null;
  lastPlayed: string | null;
  results: {
    user: string;
    grade: number | null;
    times: number;
    lastPlayed: string | null;
  }[];
}

export interface ClassReport extends ClassInput {
  _id: string;
  teacher: string;
  generated: string;
  items: ReportItem[];
  students: {
    user: string;
    alias: string;
    joined: string;
    done: number;
    /** What was not done counts as a 0. */
    grade: number | null;
    averageOfDone: number | null;
  }[];
  counted: number;
  average: number | null;
}
