export interface MenuItem {
  path: string;
  /** The same name as the title of the page. */
  name: string;
  /** At the top of the wide screens there is less space. */
  short?: string;
  icon: string;
  /** Without it, the item is for everybody. */
  only?: 'visitors' | 'users';
}

export const MENU: MenuItem[] = [
  { path: '/home', name: 'Totes les activitats', icon: 'home' },
  {
    path: '/activities/dashboard',
    name: 'Les meves activitats',
    short: 'Activitats',
    icon: 'play_circle_outline',
    only: 'users',
  },
  {
    path: '/games/dashboard',
    name: 'Les meves partides',
    short: 'Partides',
    icon: 'group_work',
    only: 'users',
  },
  {
    path: '/games/join',
    name: 'Entrar a una partida',
    short: 'Jugar',
    icon: 'av_timer',
  },
  {
    path: '/classes',
    name: 'Classes',
    short: 'Classes',
    icon: 'groups',
    only: 'users',
  },
  {
    path: '/progress',
    name: 'El meu progrés',
    short: 'Progrés',
    icon: 'trending_up',
    only: 'users',
  },
  {
    path: '/progress/students',
    name: 'Resultats dels alumnes',
    short: 'Resultats',
    icon: 'school',
    only: 'users',
  },
  {
    path: '/user/profile',
    name: 'El meu perfil',
    icon: 'account_circle',
    only: 'users',
  },
  {
    path: '/user/register',
    name: 'Registre',
    short: 'Registre',
    icon: 'create',
    only: 'visitors',
  },
  {
    path: '/login',
    name: 'Connexió',
    short: 'Connexió',
    icon: 'login',
    only: 'visitors',
  },
];

export const menuFor = (user: boolean): MenuItem[] =>
  MENU.filter(({ only }) => !only || only === (user ? 'users' : 'visitors'));
