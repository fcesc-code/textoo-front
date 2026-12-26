import { menuFor, modeOf, sectionOf } from './menu';

describe('shared > constants > menu', () => {
  const paths = (user: boolean, mode?: 'learn' | 'teach') =>
    menuFor(user, mode).map(({ path }) => path);

  it('should show to the visitors only what they can open', () => {
    expect(paths(false, 'teach')).toEqual([
      '/home',
      '/games/join',
      '/user/register',
      '/login',
    ]);
  });

  it('should have a menu to learn and another one to teach', () => {
    expect(paths(true)).toEqual([
      '/home',
      '/games/join',
      '/classes',
      '/progress',
      '/user/profile',
    ]);
    expect(paths(true, 'teach')).toEqual([
      '/activities/dashboard',
      '/games/dashboard',
      '/classes/teaching',
      '/user/profile',
    ]);
  });

  it('should say where each page is', () => {
    for (const [url, section] of [
      ['/activity/best_option/play/1', '/home'],
      ['/activity/best_option/edit/new', '/activities/dashboard'],
      ['/games/create?class=1', '/games/dashboard'],
      ['/classes/1/results?tab=report', '/classes/teaching'],
      ['/classes/1', '/classes'],
      ['/progress?language=ca', '/progress'],
    ]) {
      expect(sectionOf(url)).withContext(url).toBe(section);
    }
  });

  it('should know what each page is for', () => {
    for (const mode of ['learn', 'teach'] as const) {
      const own = paths(true, mode).filter((path) => path !== '/user/profile');
      for (const path of own) expect(modeOf(path)).withContext(path).toBe(mode);
    }
    expect(modeOf('/classes?code=ABC234')).toBe('learn');
    expect(modeOf('/classes/1')).toBe('learn');
    expect(modeOf('/classes/1/results/2')).toBe('teach');
    expect(modeOf('/classes/teaching/results')).toBe('teach');
    expect(modeOf('/activity/select_text/edit/new')).toBe('teach');
    for (const both of ['/user/profile', '/games/play/1', '/games/join/1']) {
      expect(modeOf(both)).withContext(both).toBeNull();
    }
    expect(modeOf('/activity/select_text/play/1')).toBeNull();
  });
});
