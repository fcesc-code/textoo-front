import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from 'src/app/user/user-routing.module';
import { AuthService } from '../services/auth.service';
import { sessionGuard } from './session.guard';

@Component({ template: '' })
class PageComponent {}

describe('auth > guards > sessionGuard', () => {
  let router: Router;
  let authService: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideRouter([
          { path: 'login', component: PageComponent },
          {
            path: 'user/profile',
            component: PageComponent,
            canActivate: [sessionGuard],
          },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    authService = TestBed.inject(AuthService);
    authService.removeUser();
  });

  afterEach(() => authService.removeUser());

  it('should ask to log in without a session', async () => {
    await router.navigateByUrl('/user/profile');
    expect(router.url).toBe('/login?returnUrl=%2Fuser%2Fprofile');
  });

  it('should open the page with a session', async () => {
    authService.setUser({ userId: '1', accessToken: 'token' });
    await router.navigateByUrl('/user/profile');
    expect(router.url).toBe('/user/profile');
  });

  it('should be in the profile, but not in the register', () => {
    const guards = (path: string) =>
      routes.find((route) => route.path === path)?.canActivate;
    expect(guards('profile')).toEqual([sessionGuard]);
    expect(guards('register')).toBeUndefined();
  });
});
