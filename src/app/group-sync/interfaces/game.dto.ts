import { Player } from './player.dto';

export interface gameStatus {
  scheduled: boolean;
  started: boolean;
  closed: boolean;
  organizer: string;
  timed: boolean;
  maxTime: number;
  start: Date;
}

export interface gameInfo {
  activityId: string;
  activityTitle: string;
  language: string;
  keywords: string[];
  type: string;
}

/** What is needed to create or change a game. The API knows the rest. */
export interface GameInput {
  title: string;
  activityId: string;
  /** With the time zone, so that it starts at once for everybody. */
  start: string;
  /** In seconds. Without a limit, 0. */
  maxTime: number;
  /** Its students are invited. The others need the code. */
  classId?: string;
  /** Only those of a class can count for its mark. */
  gradable?: boolean;
}

/** One that I can play and is not over. */
export interface PendingGame {
  code: string;
  title: string;
  activityTitle: string;
  start: string;
  maxTime: number;
}

export interface PendingGames {
  games: PendingGame[];
  /** The clock of the API. */
  now: number;
}

export interface GameArrival {
  answered: boolean;
  /** The clock of the API. */
  now: number;
}

export interface SavedAnswer {
  points: number;
  maxPoints: number;
  /** There was already one, which is the one that counts. */
  repeated: boolean;
}

export interface Game {
  id: string;
  title: string;
  /** The class that plays it, if there is one. */
  classId?: string;
  gradable?: boolean;
  players: Player[];
  groupScores: GroupScore;
  status: gameStatus;
  info: gameInfo;
}

export interface GroupScore {
  average: {
    correct: number;
    incorrect: number;
    answered: number;
    unanswered: number;
  };
  points: {
    average: number;
    highest: number;
  };
  participants: number;
  leaderboard: Classification[];
}

export interface Classification {
  userId: string;
  userAlias: string;
  points: number;
}
