import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, Observable, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { AuthService } from 'src/app/auth/services/auth.service';
import { HeaderMenusService } from 'src/app/shared/services/header-menus.service';
import { SpinnerService } from 'src/app/shared/services/spinner.service';
import { API_CONTROLLERS, API_ROUTES } from 'src/routes/API_ROUTES';

@Injectable({
  providedIn: 'root',
})
export class AuthInterceptorService implements HttpInterceptor {
  accessToken: string | null;

  constructor(
    private authService: AuthService,
    private spinnerService: SpinnerService,
    private headerMenusService: HeaderMenusService,
    private router: Router
  ) {
    this.accessToken = null;
  }

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    this.spinnerService.show();
    this.accessToken = this.authService.getToken();
    if (this.accessToken) {
      request = request.clone({
        setHeaders: {
          'Content-Type': 'application/json;charset=utf-8',
          Accept: 'application/json',
          Authorization: `Bearer ${this.accessToken}`,
        },
      });
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 401 || this.isLogin(request)) {
          return throwError(() => error);
        }
        this.askToLogIn();
        return EMPTY;
      }),
      finalize(() => this.spinnerService.hide())
    );
  }

  private isLogin(request: HttpRequest<any>): boolean {
    return request.url.startsWith(
      `${API_ROUTES.production}/${API_CONTROLLERS.auth}`
    );
  }

  // There is no session, or the server does not accept it any more.
  private askToLogIn(): void {
    this.authService.removeUser();
    this.headerMenusService.unauthorize();
    if (this.router.url.startsWith('/login')) return;
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url },
    });
  }
}
