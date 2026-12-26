import { menuFor, modeOf } from './menu';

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
      '/progress/students',
      '/user/profile',
    ]);
  });

  it('should know what each page is for', () => {
    for (const mode of ['learn', 'teach'] as const) {
      const own = paths(true, mode).filter((path) => path !== '/user/profile');
      for (const path of own) expect(modeOf(path)).withContext(path).toBe(mode);
    }
    expect(modeOf('/classes?code=ABC234')).toBe('learn');
    expect(modeOf('/classes/1')).toBe('learn');
    expect(modeOf('/classes/1/results/2')).toBe('teach');
    expect(modeOf('/activity/select_text/edit/new')).toBe('teach');
    for (const both of ['/user/profile', '/games/play/1', '/games/join/1']) {
      expect(modeOf(both)).withContext(both).toBeNull();
    }
    expect(modeOf('/activity/select_text/play/1')).toBeNull();
  });
});
