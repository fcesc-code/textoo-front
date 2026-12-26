import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { GroupGameService } from '../../services/group-game.service';
import { PendingGamesComponent } from './pending-games.component';

describe('group-sync > components > PendingGamesComponent', () => {
  const MINUTE = 60_000;
  let db: jasmine.SpyObj<GroupGameService>;
  let router: jasmine.SpyObj<Router>;
  let game: Subject<any>;
  const player = (name: string, online: boolean) => ({
    userId: name,
    userAlias: name,
    userAvatar: '',
    online,
  });
  /** The clock of the API goes an hour ahead. */
  const HOUR = 60 * MINUTE;
  const start = async (minutes: number[], userId = 'me') => {
    game = new Subject();
    db = jasmine.createSpyObj('GroupGameService', {
      getPendingGames: Promise.resolve({
        now: Date.now() + HOUR,
        games: minutes.map((time, index) => ({
          code: `GAME${index}`,
          title: `Partida ${index}`,
          activityTitle: 'Els animals',
          start: new Date(Date.now() + HOUR + time * MINUTE).toISOString(),
          maxTime: 60,
        })),
      }),
      watchGame: game,
      join: Promise.resolve({ answered: false, now: 0 }),
      leave: Promise.resolve(),
      giveSignOfLife: Promise.resolve(),
    });
    router = jasmine.createSpyObj('Router', ['navigateByUrl']);
    TestBed.configureTestingModule({
      declarations: [PendingGamesComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: GroupGameService, useValue: db },
        { provide: Router, useValue: router },
        { provide: AuthService, useValue: { getUser: () => ({ userId }) } },
        { provide: SharedService, useValue: { errorLog: fail } },
      ],
    });
    const fixture = TestBed.createComponent(PendingGamesComponent);
    fixture.detectChanges();
    // The intervals never let it be stable.
    await new Promise((done) => setTimeout(done));
    fixture.detectChanges();
    const text = () => {
      fixture.detectChanges();
      return fixture.nativeElement.textContent.replace(/\s+/g, ' ');
    };
    return { fixture, component: fixture.componentInstance, text };
  };

  it('should wait with the others, and say who they are', async () => {
    const { fixture, text } = await start([5, 10]);
    expect(db.join).toHaveBeenCalledOnceWith('GAME0');
    expect(text()).toContain('De moment no hi ha ningú més');
    game.next({
      players: [player('me', true), player('ona', true), player('pau', false)],
    });
    expect(text()).toContain('1 de 2 companys connectats');
    expect(text()).toContain('ona');
    expect(text()).not.toContain('pau');
    fixture.destroy();
    expect(db.leave).toHaveBeenCalledOnceWith('GAME0');
  });

  it('should come in by itself when it starts, without leaving', async () => {
    const { fixture, component } = await start([5]);
    component.games[0].startsAt = new Date(Date.now() - 1);
    component.tick();
    expect(router.navigateByUrl).toHaveBeenCalledOnceWith('/games/play/GAME0');
    fixture.destroy();
    expect(db.leave).not.toHaveBeenCalled();
  });

  it('should only show those of much later and those already started', async () => {
    const { text } = await start([-1, 60]);
    expect(text()).toContain('Ja ha començat!');
    expect(text()).toContain('Partida 1');
    expect(db.join).not.toHaveBeenCalled();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should not ask for the games of a visitor', async () => {
    const { text } = await start([5], '');
    expect(db.getPendingGames).not.toHaveBeenCalled();
    expect(text().trim()).toBe('');
  });
});
