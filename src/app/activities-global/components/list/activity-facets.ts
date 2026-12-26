import {
  ListedActivity,
  Visibility,
} from 'src/app/activities-shared/models/Activity.dto';
import {
  Facet,
  Order,
} from 'src/app/shared/components/lists/list-tools.component';
import { ActivityState } from 'src/app/shared/constants/tags';

export const stateOf = ({
  archived,
  visibility,
}: ListedActivity): ActivityState => {
  if (archived) return 'archived';
  return visibility === Visibility.CLASSES ? 'classes' : 'public';
};

/** Where the words are searched: all of it is seen in the list. */
export const activityTexts = (activity: ListedActivity) => [
  activity.title,
  activity.task,
  activity.authorName,
  activity.font?.author,
  ...(activity.keywords ?? []),
];

type ActivityFacet = Facet<ListedActivity>;
const LANGUAGE: ActivityFacet = {
  name: 'language',
  label: 'Idioma',
  kind: 'language',
  values: ({ language }) => [language],
};
const VARIETY: ActivityFacet = {
  name: 'variety',
  label: 'Varietat',
  kind: 'variety',
  values: ({ variety }) => [variety],
};
const TYPE: ActivityFacet = {
  name: 'type',
  label: 'Tipus',
  kind: 'type',
  values: ({ type }) => [type],
};
const LEVEL: ActivityFacet = {
  name: 'level',
  label: 'Nivell',
  kind: 'level',
  values: ({ level }) => [level],
};
const KEYWORD: ActivityFacet = {
  name: 'keyword',
  label: 'Paraula clau',
  kind: 'keyword',
  values: ({ keywords = [] }) => keywords,
};
const AUTHOR: ActivityFacet = {
  name: 'author',
  label: 'Autor',
  kind: 'author',
  values: ({ authorName }) => [authorName],
};
const STATE: ActivityFacet = {
  name: 'state',
  label: 'Estat',
  kind: 'state',
  values: (activity) => [stateOf(activity)],
};
const FAVOURITE: ActivityFacet = {
  name: 'favourite',
  label: 'Les meves preferides',
  flag: 'Les meves preferides',
  values: ({ favourite }) => [favourite ? 'yes' : undefined],
};

const COMMON = [LANGUAGE, VARIETY, TYPE, LEVEL, KEYWORD];
export const PUBLIC_FACETS = [...COMMON, AUTHOR, FAVOURITE];
export const OWN_FACETS = [...COMMON, STATE, FAVOURITE];

const time = (date?: Date | string) => new Date(date ?? 0).getTime();
const byTitle = (a: ListedActivity, b: ListedActivity) =>
  a.title.localeCompare(b.title, 'ca');

export const ACTIVITY_ORDERS: Order<ListedActivity>[] = [
  {
    id: 'recent',
    name: 'Més recents',
    compare: (a, b) => time(b.timestamps?.created) - time(a.timestamps?.created),
  },
  { id: 'title', name: 'Títol (A-Z)', compare: byTitle },
  {
    id: 'plays',
    name: 'Més jugades',
    compare: (a, b) => (b.plays ?? 0) - (a.plays ?? 0) || byTitle(a, b),
  },
  {
    id: 'favourites',
    name: 'Més preferides',
    compare: (a, b) =>
      (b.favourites ?? 0) - (a.favourites ?? 0) || byTitle(a, b),
  },
];
