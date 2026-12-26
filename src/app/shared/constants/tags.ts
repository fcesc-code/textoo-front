import { TYPE_NAMES } from './activity-types';
import { LANGUAGES, LEVELS, VARIETIES } from './globals';

/** What a label is about. Each kind has its own shape, icon and colour. */
export type TagKind =
  | 'language'
  | 'variety'
  | 'type'
  | 'level'
  | 'keyword'
  | 'author'
  | 'state'
  | 'plain';

export const STATES = {
  public: { name: 'Publicada', icon: 'public' },
  classes: { name: 'Només per a les teves classes', icon: 'groups' },
  archived: { name: 'Arxivada', icon: 'inventory_2' },
} as const;
export type ActivityState = keyof typeof STATES;

const TYPE_ICONS: Record<string, string> = {
  best_option: 'checklist',
  select_text: 'border_color',
  transform_aspect: 'swap_horiz',
};

const ALL_VARIETIES = Object.values(VARIETIES).flat();
const named = (list: { id: string; name: string }[], value: string) =>
  list.find(({ id }) => id === value)?.name ?? value;

/** The name that people read. */
export function tagName(kind: TagKind, value: string): string {
  switch (kind) {
    case 'language':
      return (
        LANGUAGES.find(({ short }) => short === value.trim().toUpperCase())
          ?.long ?? value
      );
    case 'variety':
      return named(ALL_VARIETIES, value);
    case 'type':
      return TYPE_NAMES[value] ?? value;
    case 'level':
      return named(LEVELS, value);
    case 'state':
      return STATES[value as ActivityState]?.name ?? value;
    default:
      return value;
  }
}

export function tagIcon(kind: TagKind, value: string): string {
  switch (kind) {
    case 'type':
      return TYPE_ICONS[value] ?? 'extension';
    case 'level':
      return 'school';
    case 'variety':
      return 'place';
    case 'author':
      return 'person';
    case 'state':
      return STATES[value as ActivityState]?.icon ?? '';
    default:
      return '';
  }
}

/** Each language has its colour, wherever it is. */
export const languageColour = (value: string): string =>
  ({ ca: 'bg-amber-800', es: 'bg-rose-800', en: 'bg-blue-800' })[
    value.trim().toLowerCase()
  ] ?? 'bg-slate-700';
