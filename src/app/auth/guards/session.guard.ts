import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Asks to log in, and comes back afterwards. */
export const sessionGuard: CanActivateFn = (_route, { url }) =>
  !!inject(AuthService).getToken() ||
  inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: url } });
