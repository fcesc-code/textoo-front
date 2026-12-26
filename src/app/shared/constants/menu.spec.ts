import { menuFor } from './menu';

describe('shared > constants > menu', () => {
  const paths = (user: boolean) => menuFor(user).map(({ path }) => path);

  it('should show to the visitors only what they can open', () => {
    expect(paths(false)).toEqual([
      '/home',
      '/games/join',
      '/user/register',
      '/login',
    ]);
  });

  it('should not ask the users to log in again', () => {
    expect(paths(true)).toContain('/classes');
    expect(paths(true)).not.toContain('/login');
  });
});
