import { Tab } from 'src/app/shared/components/tabs/tabs.component';

/** What a teacher has in «Classes»: the classes, and the results of all. */
export const TEACHING_TABS = (active: 'classes' | 'results'): Tab[] => [
  {
    name: 'Classes',
    path: '/classes/teaching',
    icon: 'groups',
    active: active === 'classes',
  },
  {
    name: 'Resultats',
    path: '/classes/teaching/results',
    icon: 'bar_chart',
    active: active === 'results',
  },
];
