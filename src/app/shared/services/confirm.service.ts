import { Injectable, Injector } from '@angular/core';
import { catchError, defer, map, Observable, of, switchMap } from 'rxjs';
import type { Question } from '../components/confirm/confirm.component';

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  constructor(private injector: Injector) {}

  /** Closing the question in any other way is a no. */
  ask(question: Question): Observable<boolean> {
    // Loaded when it is needed, to not make the first page slower.
    return defer(
      () => import('src/app/shared/components/confirm/confirm.component')
    ).pipe(
      map(({ openQuestion }) => openQuestion(this.injector, question)),
      // Without connection, or when a newer site has been published.
      catchError(() =>
        of(of(window.confirm(`${question.title}\n\n${question.text}`)))
      ),
      switchMap((answer) => answer)
    );
  }
}
