import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

/** Tells what has just happened, always in the same place. */
@Injectable({ providedIn: 'root' })
export class NoticeService {
  constructor(private snackBar: MatSnackBar) {}

  say(text: string): void {
    this.snackBar.open(text, 'Tancar', {
      duration: 6000,
      panelClass: 'notice',
    });
  }

  /** It stays until it is closed. */
  fail(text: string): void {
    this.snackBar.open(text, 'Tancar', {
      politeness: 'assertive',
      panelClass: ['notice', 'notice-error'],
    });
  }
}
