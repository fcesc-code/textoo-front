import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthToken } from '../models/Auth.dto';
import { AuthInterceptorService } from './auth-interceptor.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { SpinnerService } from 'src/app/shared/services/spinner.service';
import { UserService } from 'src/app/user/services/user.service';
import { API_CONTROLLERS, API_ROUTES } from 'src/routes/API_ROUTES';

describe('auth > services > authInterceptorService', () => {
  const TITLE = 'test';
  const USER: AuthToken = {
    accessToken: 'some very long token',
    userId: '626584019fd54ca5d5fbc940',
  };
  const URL = `${API_ROUTES.production}/${API_CONTROLLERS.users}/${USER.userId}`;
  let authService: AuthService;
  let httpMock: HttpTestingController;
  let spinnerService: SpinnerService;
  let userService: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthInterceptorService,
          multi: true,
        },
      ],
    });
    authService = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    spinnerService = TestBed.inject(SpinnerService);
    userService = TestBed.inject(UserService);
  });

  afterEach(() => {
    authService.removeUser();
    httpMock.verify();
  });

  it(`${TITLE} 1 > should set the headers of an authorized request`, () => {
    authService.setUser(USER);

    userService.getUSerById(USER.userId).subscribe();

    const { request } = httpMock.expectOne(URL);
    expect(request.headers.get('Content-Type')).toBe(
      'application/json;charset=utf-8'
    );
    expect(request.headers.get('Accept')).toBe('application/json');
    expect(request.headers.get('Authorization')).toBe(
      `Bearer ${USER.accessToken}`
    );
  });

  it(`${TITLE} 2 > should not send a token without a user`, () => {
    authService.removeUser();

    userService.getUSerById(USER.userId).subscribe();

    const { request } = httpMock.expectOne(URL);
    expect(request.headers.has('Authorization')).toBeFalse();
  });

  it(`${TITLE} 3 > should show the spinner until the request finishes`, () => {
    userService.getUSerById(USER.userId).subscribe();
    expect(spinnerService.get().getValue()).toBeTrue();

    httpMock.expectOne(URL).flush({});
    expect(spinnerService.get().getValue()).toBeFalse();
  });
});
