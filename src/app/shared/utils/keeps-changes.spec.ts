import { Directive } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from '../services/confirm.service';
import { KeepsChanges } from './keeps-changes';

@Directive({ standalone: false })
class Page extends KeepsChanges {
  changed = false;
}

describe('shared > utils > KeepsChanges', () => {
  const ask = jasmine.createSpy('ask');
  let token: string;
  let page: Page;
  const leaves = (next: string) => {
    let answer: boolean | undefined;
    page.canLeave(next).subscribe((leave) => (answer = leave));
    return answer;
  };

  beforeEach(() => {
    token = 'a token';
    ask.calls.reset();
    ask.and.returnValue(of(false));
    TestBed.configureTestingModule({
      providers: [
        { provide: ConfirmService, useValue: { ask } },
        { provide: AuthService, useValue: { getToken: () => token } },
      ],
    });
    page = TestBed.runInInjectionContext(() => new Page());
  });

  it('should ask only when there is something to lose', () => {
    expect(leaves('/home')).toBe(true);
    expect(ask).not.toHaveBeenCalled();
    page.changed = true;
    expect(leaves('/home')).toBe(false);
    expect(leaves('/logout')).toBe(false);
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it('should not ask to who has just deleted the account', () => {
    page.changed = true;
    token = '';
    expect(leaves('/logout')).toBe(true);
    expect(leaves('/login')).toBe(false);
  });
});
