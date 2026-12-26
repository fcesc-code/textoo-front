import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { MISSING_FILE } from './update.service';

const MAX = 5;

/** Tells the API what fails, because otherwise nobody would know about it. */
@Injectable()
export class SiteErrorHandler extends ErrorHandler {
  private sent = new Set<string>();

  override handleError(error: unknown): void {
    super.handleError(error);
    if (environment.production) this.send(error);
  }

  send(error: unknown): void {
    const { message = String(error), stack = '' } = (error ??
      {}) as Partial<Error>;
    // The API knows its own failures, and the old versions update by themselves.
    if (error instanceof HttpErrorResponse || MISSING_FILE.test(message)) return;
    if (!message || this.sent.has(message) || this.sent.size >= MAX) return;
    this.sent.add(message);
    // Neither the session nor who it is.
    fetch(`${environment.api}/site-errors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: message.slice(0, 300),
        stack: stack.slice(0, 3000),
        page: location.pathname.slice(0, 200),
      }),
    }).catch(() => undefined);
  }
}
