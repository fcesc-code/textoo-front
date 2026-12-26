import {
  Facet,
  Order,
} from 'src/app/shared/components/lists/list-tools.component';
import { ActivityTotals, PlayedTotals } from '../models/progress.dto';

const accuracy = ({ accuracy }: ActivityTotals) => accuracy ?? 0;
const byTitle = (a: ActivityTotals, b: ActivityTotals) =>
  a.title.localeCompare(b.title, 'ca');
/** Those without a topic, at the end. */
const topic = ({ keywords }: PlayedTotals) =>
  [...keywords].sort((a, b) => a.localeCompare(b, 'ca'))[0] ?? '\uffff';

const LAST: Order<ActivityTotals> = {
  id: 'last',
  name: 'Fetes més recentment',
  compare: (a, b) => b.lastPlayed.localeCompare(a.lastPlayed) || byTitle(a, b),
};
const WORST: Order<ActivityTotals> = {
  id: 'worst',
  name: 'Menys encerts primer',
  compare: (a, b) => accuracy(a) - accuracy(b) || byTitle(a, b),
};
const BEST: Order<ActivityTotals> = {
  id: 'best',
  name: 'Més encerts primer',
  compare: (a, b) => accuracy(b) - accuracy(a) || byTitle(a, b),
};
const TIMES: Order<ActivityTotals> = {
  id: 'times',
  name: 'Més vegades fetes',
  compare: (a, b) => b.played - a.played || byTitle(a, b),
};
const TITLE: Order<ActivityTotals> = {
  id: 'title',
  name: 'Títol (A-Z)',
  compare: byTitle,
};
const TOPIC: Order<PlayedTotals> = {
  id: 'topic',
  name: 'Tema',
  compare: (a, b) => topic(a).localeCompare(topic(b), 'ca') || byTitle(a, b),
};

/** Of the own progress. */
export const ORDERS: Order<PlayedTotals>[] = [
  LAST,
  WORST,
  BEST,
  TIMES,
  TITLE,
  TOPIC,
];
/** Of the results of the others: first, what costs more. */
export const RESULT_ORDERS: Order<ActivityTotals>[] = [
  WORST,
  BEST,
  TIMES,
  LAST,
  TITLE,
];

export const TYPE_FACET: Facet<{ type: string }> = {
  name: 'type',
  label: 'Tipus',
  kind: 'type',
  values: ({ type }) => [type],
};
export const KEYWORD_FACET: Facet<PlayedTotals> = {
  name: 'keyword',
  label: 'Paraula clau',
  kind: 'keyword',
  values: ({ keywords }) => keywords,
};
