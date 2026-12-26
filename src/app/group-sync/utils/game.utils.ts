import { Game, GroupScore } from '../interfaces/game.dto';
import { Player, PublicUser } from '../interfaces/player.dto';

/** The API waits this long for the answers that are sent at the end. */
export const EXTRA_TIME = 10_000;

type SavedDate = string | number | Date | { toDate(): Date };
/** A game as the API or Firestore send it. */
type SavedGame = Partial<Omit<Game, 'status'>> & {
  status: Omit<Game['status'], 'start'> & { start: SavedDate };
};

/** Reads a date saved as text, as a Date or as a Firestore Timestamp. */
export function toDate(value: SavedDate): Date {
  return typeof value === 'object' && 'toDate' in value
    ? value.toDate()
    : new Date(value);
}

/** Formats a date in local time, as a datetime-local input expects it. */
export function toInputDate(value: SavedDate): string {
  const date = toDate(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** The id of a game is the one of its document, whatever its data says. */
export function toGame(id: string, saved: object): Game {
  const data = saved as SavedGame;
  return {
    ...data,
    id,
    players: data.players || [],
    status: { ...data.status, start: toDate(data.status.start) },
  } as Game;
}

export function toPlayer(user: PublicUser, online = false): Player {
  return {
    teamId: '',
    teamAlias: '',
    teamAvatar: '',
    teamColor: '',
    userId: user.userId,
    userAlias: user.userAlias,
    userAvatar: user.userAvatar || '',
    online,
  };
}

export function hasStarted(game: Game, now = Date.now()): boolean {
  return game.status.start.getTime() <= now;
}

/** When the time is over. Without a limit, it is the API who closes the game. */
export function hasEnded(game: Game, now = Date.now()): boolean {
  if (game.status.closed) return true;
  return game.status.maxTime > 0 && endOf(game) <= now;
}

export function endOf(game: Game): number {
  return game.status.start.getTime() + game.status.maxTime * 1000;
}

export function isOnline(game: Game, userId: string): boolean {
  return game.players.some(
    (player) => player.userId === userId && player.online
  );
}

export function emptyGroupScore(): GroupScore {
  return {
    average: { correct: 0, incorrect: 0, answered: 0, unanswered: 0 },
    points: { average: 0, highest: 0 },
    participants: 0,
    leaderboard: [],
  };
}
