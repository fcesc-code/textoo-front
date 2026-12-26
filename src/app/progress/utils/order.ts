import { PlayedTotals } from '../models/progress.dto';

type Compare = (a: PlayedTotals, b: PlayedTotals) => number;

const byTitle: Compare = (a, b) => a.title.localeCompare(b.title, 'ca');
const accuracy = ({ accuracy }: PlayedTotals) => accuracy ?? 0;
/** Those without a topic, at the end. */
const topic = ({ keywords }: PlayedTotals) =>
  [...keywords].sort((a, b) => a.localeCompare(b, 'ca'))[0] ?? '\uffff';

export const ORDERS: { id: string; name: string; compare: Compare }[] = [
  {
    id: 'last',
    name: 'Última vegada que les has fet',
    compare: (a, b) => b.lastPlayed.localeCompare(a.lastPlayed),
  },
  {
    id: 'worst',
    name: "Menys encerts primer",
    compare: (a, b) => accuracy(a) - accuracy(b),
  },
  {
    id: 'best',
    name: 'Més encerts primer',
    compare: (a, b) => accuracy(b) - accuracy(a),
  },
  {
    id: 'times',
    name: 'Més vegades fetes',
    compare: (a, b) => b.played - a.played,
  },
  {
    id: 'topic',
    name: 'Tema',
    compare: (a, b) => topic(a).localeCompare(topic(b), 'ca'),
  },
];

export function inOrder(list: PlayedTotals[], id: string): PlayedTotals[] {
  const { compare } = ORDERS.find((order) => order.id === id) ?? ORDERS[0];
  return [...list].sort((a, b) => compare(a, b) || byTitle(a, b));
}
