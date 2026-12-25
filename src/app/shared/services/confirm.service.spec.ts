import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { ConfirmService } from './confirm.service';

describe('shared > services > ConfirmService', () => {
  const QUESTION = { title: 'Sure?', text: 'Really', yes: 'Yes', no: 'No' };

  for (const [button, answer] of [
    ['Yes', true],
    ['No', false],
  ] as const) {
    it(`should answer ${answer} to ${button}`, async () => {
      const response = firstValueFrom(
        TestBed.inject(ConfirmService).ask(QUESTION)
      );
      const find = () => document.querySelector('mat-dialog-container');
      while (!find()) await new Promise((done) => setTimeout(done, 10));
      TestBed.tick();
      const dialog = find()!;
      expect(dialog.textContent).toContain('Really');
      Array.from(dialog.querySelectorAll('button'))
        .find(({ textContent }) => textContent?.trim() === button)!
        .click();
      expect(await response).toBe(answer);
    });
  }
});
