import { AnswerConstructor } from 'src/app/activities-shared/models/Answer.dto';
import { Game, gameScore, GroupScore } from '../interfaces/game.dto';
import { Player, PublicUser } from '../interfaces/player.dto';

/** Reads a date saved as text, as a Date or as a Firestore Timestamp. */
export function toDate(value: any): Date {
  return typeof value?.toDate === 'function' ? value.toDate() : new Date(value);
}

/** Formats a date in local time, as a datetime-local input expects it. */
export function toInputDate(value: any): string {
  const date = toDate(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** The id of a game is the one of its document, whatever its data says. */
export function toGame(id: string, data: any): Game {
  return {
    ...data,
    id,
    players: data.players || [],
    scores: data.scores || [],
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

/**
 * A game with a time limit ends when its time is over. Without a limit, it ends
 * when all the players online have answered.
 */
export function hasEnded(game: Game, now = Date.now()): boolean {
  if (game.status.closed) return true;
  if (!hasStarted(game, now)) return false;
  return game.status.maxTime > 0
    ? game.status.start.getTime() + game.status.maxTime * 1000 <= now
    : everybodyHasAnswered(game);
}

export function everybodyHasAnswered(game: Game): boolean {
  return (
    game.scores.length > 0 &&
    game.players
      .filter((player) => player.online)
      .every((player) => hasAnswered(game, player.userId))
  );
}

export function hasAnswered(game: Game, userId: string): boolean {
  return game.scores.some((score) => score.userId === userId);
}

/* The functions below return the fields to update, or null if there are none */

export function connectPlayer(
  game: Game,
  user: PublicUser
): Partial<Game> | null {
  const player = game.players.find(({ userId }) => userId === user.userId);
  if (player?.online) return null;
  return {
    players: player
      ? setOnline(game.players, user.userId, true)
      : [...game.players, toPlayer(user, true)],
  };
}

export function disconnectPlayer(
  game: Game,
  userId: string
): Partial<Game> | null {
  return game.players.some((player) => player.userId === userId && player.online)
    ? { players: setOnline(game.players, userId, false) }
    : null;
}

/** Disconnects a player who has given no sign of life since the given one. */
export function disconnectIfSilent(
  game: Game,
  userId: string,
  lastSeen: number | undefined
): Partial<Game> | null {
  return game.seen?.[userId] === lastSeen
    ? disconnectPlayer(game, userId)
    : null;
}

function setOnline(players: Player[], userId: string, online: boolean) {
  return players.map((player) =>
    player.userId === userId ? { ...player, online } : player
  );
}

export function addScore(
  game: Game,
  answer: AnswerConstructor,
  now = Date.now()
): Partial<Game> | null {
  if (hasAnswered(game, answer.userId) || hasEnded(game, now)) return null;
  // Firestore rejects undefined values.
  const score = JSON.parse(JSON.stringify({ ...answer, id: '' })) as gameScore;
  return { scores: [...game.scores, score] };
}

export function emptyGroupScore(): GroupScore {
  return {
    average: { correct: 0, incorrect: 0, answered: 0, unanswered: 0 },
    points: { average: 0, highest: 0 },
    participants: 0,
    leaderboard: [],
  };
}

/** The averages are percentages, from 0 to 100, of those who have answered. */
export function calculateGroupScores(game: Game): GroupScore {
  const result = emptyGroupScore();
  result.participants = game.players.length;
  if (game.scores.length === 0) return result;

  const average = (value: (score: gameScore) => number) =>
    game.scores.reduce((sum, score) => sum + value(score), 0) /
    game.scores.length;
  // More than the total when there are mistakes out of the questions.
  const all = ({ total, correct, incorrect, unanswered }: gameScore) =>
    unanswered === undefined ? total : correct + incorrect + unanswered;
  const percent = (value: (score: gameScore) => number) =>
    average((score) => (all(score) ? (value(score) / all(score)) * 100 : 0));
  const points = (score: gameScore) => score.correct * score.pointsPerQuestion;

  result.average.correct = percent((score) => score.correct);
  result.average.incorrect = percent((score) => score.incorrect);
  result.average.answered = result.average.correct + result.average.incorrect;
  result.average.unanswered = 100 - result.average.answered;
  result.points.average = average(points);
  result.points.highest = Math.max(...game.scores.map(points));
  result.leaderboard = game.scores
    .map((score) => ({
      userId: score.userId,
      userAlias:
        game.players.find((player) => player.userId === score.userId)
          ?.userAlias || '',
      points: points(score),
    }))
    .sort((a, b) => b.points - a.points);
  return result;
}
