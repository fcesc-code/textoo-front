import { Component, Inject, Injector } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogModule,
} from '@angular/material/dialog';
import { map, Observable } from 'rxjs';

export interface Question {
  title: string;
  text: string;
  yes: string;
  no: string;
}

@Component({
  selector: 'app-confirm',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{ question.title }}</h2>
    <mat-dialog-content>{{ question.text }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button [mat-dialog-close]="false">{{ question.no }}</button>
      <button mat-button [mat-dialog-close]="true">{{ question.yes }}</button>
    </mat-dialog-actions>
  `,
})
export class ConfirmComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public question: Question) {}
}

export function openQuestion(
  injector: Injector,
  question: Question
): Observable<boolean> {
  return injector
    .get(MatDialog)
    .open(ConfirmComponent, { data: question, maxWidth: '28rem' })
    .afterClosed()
    .pipe(map((answer) => answer === true));
}
