/** To learn or to teach: each one has its own menu and its own colour. */
export type Mode = 'learn' | 'teach';

export interface MenuItem {
  path: string;
  /** The same name as the title of the page. */
  name: string;
  /** At the top of the wide screens there is less space. */
  short?: string;
  icon: string;
}

const LEARN: MenuItem[] = [
  { path: '/home', name: 'Activitats', short: 'Activitats', icon: 'home' },
  {
    path: '/games/join',
    name: 'Jugar en equip',
    short: 'Jugar en equip',
    icon: 'av_timer',
  },
];

const LEARN_WITH_ACCOUNT: MenuItem[] = [
  { path: '/classes', name: 'Classes', short: 'Classes', icon: 'groups' },
  {
    path: '/progress',
    name: 'El meu progrés',
    short: 'Progrés',
    icon: 'trending_up',
  },
];

const TEACH: MenuItem[] = [
  {
    path: '/activities/dashboard',
    name: 'Les meves activitats',
    short: 'Activitats',
    icon: 'edit_note',
  },
  {
    path: '/games/dashboard',
    name: 'Les meves partides',
    short: 'Partides',
    icon: 'group_work',
  },
  {
    path: '/classes/teaching',
    name: 'Les meves classes',
    short: 'Classes',
    icon: 'groups',
  },
];

const PROFILE: MenuItem = {
  path: '/user/profile',
  name: 'El meu perfil',
  icon: 'account_circle',
};

const VISITOR: MenuItem[] = [
  {
    path: '/user/register',
    name: 'Registre',
    short: 'Registre',
    icon: 'create',
  },
  { path: '/login', name: 'Connexió', short: 'Connexió', icon: 'login' },
];

export const menuFor = (user: boolean, mode: Mode = 'learn'): MenuItem[] => {
  if (!user) return [...LEARN, ...VISITOR];
  const items = mode === 'teach' ? TEACH : [...LEARN, ...LEARN_WITH_ACCOUNT];
  return [...items, PROFILE];
};

/** The pages that are inside of others, for the menu to say where we are. */
const INSIDE: [RegExp, string][] = [
  [/^\/(activities\/mosaic|activity\/[^/]+\/play)/, '/home'],
  [/^\/activity\/[^/]+\/edit/, '/activities/dashboard'],
  [/^\/games\/(create|edit)/, '/games/dashboard'],
  [/^\/games\/(join|play)/, '/games/join'],
  [/^\/classes\/(teaching|[^/]+\/results)/, '/classes/teaching'],
  [/^\/classes/, '/classes'],
];

/** The path of the menu where a page is. */
export function sectionOf(url: string): string {
  const path = url.split(/[?#]/)[0];
  return INSIDE.find(([pages]) => pages.test(path))?.[1] ?? path;
}

const TEACHING =
  /^\/(activities\/dashboard|games\/(dashboard|create|edit)|classes\/teaching|classes\/[^/]+\/results|activity\/[^/]+\/edit)(\/|$)/;
const LEARNING =
  /^\/(home|activities\/mosaic|games\/join|classes(\/[^/]+)?|progress)$/;

/** Nothing for the pages of both, such as the profile or an activity. */
export function modeOf(url: string): Mode | null {
  const path = url.split(/[?#]/)[0];
  if (TEACHING.test(path)) return 'teach';
  return LEARNING.test(path) ? 'learn' : null;
}
