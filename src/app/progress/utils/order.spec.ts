import { PlayedTotals } from '../models/progress.dto';
import { ORDERS } from './order';

describe('progress > utils > ORDERS', () => {
  const made = (
    title: string,
    accuracy: number,
    played: number,
    day: number,
    keywords: string[]
  ) =>
    ({
      title,
      accuracy,
      played,
      keywords,
      lastPlayed: `2026-12-0${day}T10:00:00.000Z`,
    } as PlayedTotals);
  const LIST = [
    made('B', 50, 1, 3, ['verbs', 'natura']),
    made('A', 90, 5, 1, []),
    made('C', 10, 2, 2, ['accents']),
  ];
  const titles = (order: string) =>
    [...LIST]
      .sort(ORDERS.find(({ id }) => id === order)!.compare)
      .map(({ title }) => title)
      .join('');

  it('should sort by each thing', () => {
    expect(titles('last')).toBe('BCA');
    expect(titles('worst')).toBe('CBA');
    expect(titles('best')).toBe('ABC');
    expect(titles('times')).toBe('ACB');
    expect(titles('topic')).toBe('CBA');
    expect(titles('title')).toBe('ABC');
  });
});
