import { Game } from '../interfaces/game.dto';
import {
  hasEnded,
  hasStarted,
  isOnline,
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
  });

  it('should start and end on time', () => {
    expect(hasStarted(game(), at(-1))).toBe(false);
    expect(hasStarted(game(), at(0))).toBe(true);
    expect(hasEnded(game(), at(-1))).toBe(false);
    expect(hasEnded(game(), at(59))).toBe(false);
    expect(hasEnded(game(), at(60))).toBe(true);
    expect(hasEnded(game({}, 60, true), at(1))).toBe(true);
  });

  it('should end a game without a limit when the API closes it', () => {
    expect(hasEnded(game({}, 0), at(9999))).toBe(false);
    expect(hasEnded(game({}, 0, true), at(1))).toBe(true);
  });

  it('should know who is online', () => {
    const players = [toPlayer(user('a'), true), toPlayer(user('b'))];
    const found = ['a', 'b', 'c'].map((id) => isOnline(game({ players }), id));
    expect(found).toEqual([true, false, false]);
  });
});
