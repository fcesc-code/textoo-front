import { Directive, HostListener, inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { Observable, of } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from '../services/confirm.service';

/** A page with a form: it asks before losing what is not saved. */
@Directive()
export abstract class KeepsChanges {
  private question = inject(ConfirmService);
  private session = inject(AuthService);

  /** If there is something that would be lost. */
  abstract get changed(): boolean;

  canLeave(next = ''): Observable<boolean> {
    // Once the account is deleted, there is nowhere to save them.
    const deleted = next === '/logout' && !this.session.getToken();
    if (!this.changed || deleted) return of(true);
    return this.question.ask({
      title: 'Vols sortir sense desar?',
      text: 'Has fet canvis en aquesta pàgina i es perdran.',
      yes: 'Sortir sense desar',
      no: 'Continuar editant',
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  askBeforeClosing(event: Event): void {
    if (this.changed) event.preventDefault();
  }
}

export const askBeforeLosingChanges: CanDeactivateFn<KeepsChanges> = (
  page,
  _route,
  _state,
  next
) => page.canLeave(next?.url);
