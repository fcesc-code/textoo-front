import { Game, gameScore } from '../interfaces/game.dto';
import {
  addScore,
  calculateGroupScores,
  connectPlayer,
  disconnectIfSilent,
  disconnectPlayer,
  hasEnded,
  hasStarted,
  toDate,
  toGame,
  toInputDate,
  toPlayer,
} from './game.utils';

const START = new Date('2030-01-01T10:00:00.000Z');
const at = (seconds: number) => START.getTime() + seconds * 1000;
const user = (id: string) => ({
  userId: id,
  userAlias: id.toUpperCase(),
  userAvatar: '',
});
const score = (userId: string, correct: number, incorrect = 0) =>
  ({
    userId,
    correct,
    incorrect,
    total: 4,
    pointsPerQuestion: 5,
    activityId: 'activity',
    answers: [],
  } as any as gameScore);
const game = (changes: any = {}, maxTime = 60, closed = false): Game =>
  toGame('game', {
    title: 'A game',
    status: { start: START.toISOString(), maxTime, closed },
    ...changes,
  });

describe('group-sync > utils > game', () => {
  it('should read the dates of old and new games', () => {
    expect(toDate(START.toISOString())).toEqual(START);
    expect(toDate(START)).toEqual(START);
    expect(toDate({ toDate: () => START })).toEqual(START);
  });

  it('should format the date for the input without changing the moment', () => {
    const text = toInputDate(START);
    expect(text).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(new Date(text)).toEqual(START);
  });

  it('should use the id of the document and complete missing lists', () => {
    const result = toGame('real', { id: 'other', status: { start: START } });
    expect(result.id).toBe('real');
    expect(result.players).toEqual([]);
    expect(result.scores).toEqual([]);
  });

  it('should start and end on time', () => {
    expect(hasStarted(game(), at(-1))).toBe(false);
    expect(hasStarted(game(), at(0))).toBe(true);
    expect(hasEnded(game(), at(-1))).toBe(false);
    expect(hasEnded(game(), at(59))).toBe(false);
    expect(hasEnded(game(), at(60))).toBe(true);
    expect(hasEnded(game({}, 60, true), at(1))).toBe(true);
  });

  it('should end a game without limit when all the players online answer', () => {
    const players = [toPlayer(user('a'), true), toPlayer(user('b'), true)];
    expect(hasEnded(game({ players }, 0), at(9999))).toBe(false);
    const one = { players, scores: [score('a', 1)] };
    expect(hasEnded(game(one, 0), at(1))).toBe(false);
    const all = { players, scores: [score('a', 1), score('b', 1)] };
    expect(hasEnded(game(all, 0), at(1))).toBe(true);
    const left = { ...one, players: [players[0], toPlayer(user('b'))] };
    expect(hasEnded(game(left, 0), at(1))).toBe(true);
  });

  it('should connect invited players and those who only have the code', () => {
    const invited = game({ players: [toPlayer(user('a'))] });
    expect(connectPlayer(invited, user('a'))?.players?.[0].online).toBe(true);
    const players = connectPlayer(invited, user('b'))?.players;
    expect(players?.map(({ userId }) => userId)).toEqual(['a', 'b']);
    const online = game({ players: [toPlayer(user('a'), true)] });
    expect(connectPlayer(online, user('a'))).toBeNull();
  });

  it('should disconnect only the player who leaves', () => {
    const both = game({
      players: [toPlayer(user('a'), true), toPlayer(user('b'), true)],
    });
    const players = disconnectPlayer(both, 'a')?.players;
    expect(players?.map(({ online }) => online)).toEqual([false, true]);
    expect(disconnectPlayer(both, 'nobody')).toBeNull();
  });

  it('should disconnect a silent player, unless there is a new sign', () => {
    const data = { players: [toPlayer(user('a'), true)], seen: { a: 7 } };
    expect(disconnectIfSilent(game(data), 'a', 7)).not.toBeNull();
    expect(disconnectIfSilent(game(data), 'a', 6)).toBeNull();
  });

  it('should accept one answer for each player, and only on time', () => {
    const answered = game({ scores: [score('a', 1)] });
    expect(addScore(answered, score('a', 4), at(1))).toBeNull();
    expect(addScore(answered, score('b', 4), at(61))).toBeNull();
    const scores = addScore(answered, score('b', 4), at(1))?.scores;
    expect(scores?.map(({ userId }) => userId)).toEqual(['a', 'b']);
  });

  it('should not send undefined values to the database', () => {
    const answer = { ...score('a', 1), time: undefined };
    const saved = addScore(game(), answer, at(1))?.scores?.[0];
    expect('time' in (saved as object)).toBe(false);
  });

  it('should calculate averages and sort the leaderboard', () => {
    const result = calculateGroupScores(
      game({
        players: ['a', 'b', 'c'].map((id) => toPlayer(user(id))),
        scores: [score('a', 1, 1), score('b', 3, 1)],
      })
    );
    expect(result.average).toEqual({
      correct: 50,
      incorrect: 25,
      answered: 75,
      unanswered: 25,
    });
    expect(result.points).toEqual({ average: 10, highest: 15 });
    expect(result.participants).toBe(3);
    expect(result.leaderboard).toEqual([
      { userId: 'b', userAlias: 'B', points: 15 },
      { userId: 'a', userAlias: 'A', points: 5 },
    ]);
  });

  it('should count the mistakes out of the questions', () => {
    const wrong = { ...score('a', 4, 4), total: 4, unanswered: 0 };
    const { average, points } = calculateGroupScores(game({ scores: [wrong] }));
    expect(average).toEqual({
      correct: 50,
      incorrect: 50,
      answered: 100,
      unanswered: 0,
    });
    expect(points.highest).toBe(20);
  });

  it('should calculate the results when nobody has answered', () => {
    const result = calculateGroupScores(game());
    expect(result.average.answered).toBe(0);
    expect(result.leaderboard).toEqual([]);
  });
});
