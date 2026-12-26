import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, map } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { GroupGameService } from '../../services/group-game.service';
import { emptyGroupScore, toGame, toPlayer } from '../../utils/game.utils';
import { GameComponent } from './game.component';

describe('group-sync > components > game > GameComponent', () => {
  let userId: string;
  let data$: BehaviorSubject<any>;
  let games: jasmine.SpyObj<GroupGameService>;
  const router = { navigateByUrl: jasmine.createSpy('navigateByUrl') };
  const PLAYED = { activityId: 'activity', seconds: 5, game: true };
  // The clock of the game never lets the fixture become stable.
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  const inSeconds = (seconds: number) =>
    new Date(Date.now() + seconds * 1000).toISOString();
  const newData = (start: string, maxTime = 60, closed = false) => ({
    title: 'A game',
    info: { type: 'best_option', activityId: 'activity' },
    status: { start, maxTime, closed },
    players: [
      toPlayer({ userId: 'anna', userAlias: 'Anna', userAvatar: '' }),
    ],
    groupScores: emptyGroupScore(),
  });
  const setOnline = (online: boolean) =>
    data$.next({
      ...data$.value,
      players: data$.value.players.map((p: any) => ({ ...p, online })),
    });

  const enter = async (
    id = 'anna'
  ): Promise<ComponentFixture<GameComponent>> => {
    userId = id;
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    await settle();
    fixture.detectChanges();
    return fixture;
  };
  const find = (fixture: ComponentFixture<GameComponent>, selector: string) => {
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector(selector);
  };

  beforeEach(async () => {
    router.navigateByUrl.calls.reset();
    data$ = new BehaviorSubject<any>(newData(inSeconds(600)));
    games = jasmine.createSpyObj('GroupGameService', [
      'watchGame',
      'join',
      'answer',
      'giveSignOfLife',
      'leave',
      'close',
    ]);
    games.watchGame.and.callFake((id: string) =>
      data$.pipe(map((data) => (data ? toGame(id, data) : null)))
    );
    games.join.and.callFake(async () => {
      setOnline(true);
      return { answered: false, now: Date.now() };
    });
    games.answer.and.resolveTo({ points: 5, maxPoints: 5, repeated: false });
    games.giveSignOfLife.and.resolveTo();
    games.leave.and.resolveTo();
    games.close.and.resolveTo();
    await TestBed.configureTestingModule({
      declarations: [GameComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        { provide: GroupGameService, useFactory: () => games },
        { provide: Router, useValue: router },
        {
          provide: AuthService,
          useValue: { getUser: () => ({ userId, accessToken: 'token' }) },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'abc234' } } },
        },
      ],
    }).compileComponents();
  });

  it('should send to the login who has no session', async () => {
    await enter('');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
    expect(games.watchGame).not.toHaveBeenCalled();
  });

  it('should tell when the game does not exist', async () => {
    data$.next(null);
    expect(find(await enter(), '#gameNotFound')).not.toBeNull();
    expect(games.join).not.toHaveBeenCalled();
  });

  it('should join once, and wait for the start', async () => {
    const fixture = await enter();
    data$.next({ ...data$.value });
    expect(games.join).toHaveBeenCalledOnceWith('ABC234');
    expect(find(fixture, 'app-countdown')).not.toBeNull();
    expect(find(fixture, 'app-play-best-option')).toBeNull();
  });

  it('should not join twice while the others do not see it yet', async () => {
    games.join.and.resolveTo({ answered: false, now: Date.now() });
    await enter();
    data$.next({ ...data$.value });
    data$.next({ ...data$.value });
    expect(games.join).toHaveBeenCalledTimes(1);
  });

  it('should join again when the others see that the player left', async () => {
    await enter();
    data$.next({ ...data$.value });
    setOnline(false);
    await settle();
    expect(games.join).toHaveBeenCalledTimes(2);
  });

  it('should explain why it is not possible to join', async () => {
    games.join.and.rejectWith({ status: 409, message: 'This game is full' });
    const fixture = await enter();
    expect(find(fixture, '[role=alert]')?.textContent).toContain('plena');
    // Nobody has to be told: the player was never there.
    fixture.destroy();
    expect(games.leave).not.toHaveBeenCalled();
  });

  it('should leave once when the page is closed', async () => {
    const fixture = await enter();
    window.dispatchEvent(new Event('pagehide'));
    fixture.destroy();
    expect(games.leave).toHaveBeenCalledOnceWith('ABC234');
  });

  it('should use the clock of the API', async () => {
    games.join.and.callFake(async () => {
      setOnline(true);
      return { answered: false, now: Date.now() + 700_000 };
    });
    const { componentInstance } = await enter();
    expect(componentInstance.hasStarted()).toBeTrue();
    expect(componentInstance.hasEnded()).toBeTrue();
    const seconds = (componentInstance.getStartDate().getTime() - Date.now()) / 1000;
    expect(Math.round(seconds)).toBe(-100);
  });

  it('should show the activity, but not the results, while playing', async () => {
    data$.next(newData(inSeconds(-1)));
    const fixture = await enter();
    expect(find(fixture, 'app-play-best-option')).not.toBeNull();
    expect(find(fixture, 'app-group-results')).toBeNull();
  });

  it('should send what was answered', async () => {
    data$.next(newData(inSeconds(-1)));
    const fixture = await enter();
    await fixture.componentInstance.onAnswerEvent(PLAYED);
    expect(games.answer).toHaveBeenCalledOnceWith('ABC234', PLAYED);
    expect(find(fixture, '[role=status]')?.textContent).toContain('enviada');
  });

  it('should tell that only the first answer counts', async () => {
    games.answer.and.resolveTo({ points: 0, maxPoints: 5, repeated: true });
    data$.next(newData(inSeconds(-1)));
    const fixture = await enter();
    await fixture.componentInstance.onAnswerEvent(PLAYED);
    expect(find(fixture, '[role=status]')?.textContent).toContain('primera');
  });

  it('should not show the activity to who had already answered', async () => {
    games.join.and.callFake(async () => {
      setOnline(true);
      return { answered: true, now: Date.now() };
    });
    data$.next(newData(inSeconds(-1)));
    const fixture = await enter();
    expect(find(fixture, '#answeredBefore')).not.toBeNull();
    expect(find(fixture, 'app-play-best-option')).toBeNull();
  });

  it('should let try again when the answer is not sent', async () => {
    data$.next(newData(inSeconds(-1)));
    const fixture = await enter();
    games.answer.and.rejectWith({ status: 0, message: 'offline' });
    await fixture.componentInstance.onAnswerEvent(PLAYED);
    const again = find(fixture, '#sendAgain') as HTMLButtonElement;
    games.answer.and.resolveTo({ points: 5, maxPoints: 5, repeated: false });
    again.click();
    await settle();
    expect(games.answer.calls.mostRecent().args[1]).toEqual(PLAYED);
    expect(find(fixture, '[role=alert]')).toBeNull();
  });

  it('should collect the answers just before the end of the time', async () => {
    data$.next(newData(inSeconds(-1)));
    const { componentInstance } = await enter();
    const player = jasmine.createSpyObj('player', ['finish']);
    (componentInstance as any).player = player;
    componentInstance.collectAnswers(Date.now() + 50_000);
    expect(player.finish).not.toHaveBeenCalled();
    componentInstance.collectAnswers(Date.now() + 57_500);
    expect(player.finish).toHaveBeenCalledTimes(1);
  });

  it('should ask to close the game after the end, but not all the time', async () => {
    data$.next(newData(inSeconds(-1)));
    const { componentInstance } = await enter();
    const end = Date.now() + 59_000;
    componentInstance.closeWhenEnded(end - 1_000);
    componentInstance.closeWhenEnded(end + 500);
    expect(games.close).not.toHaveBeenCalled();
    componentInstance.closeWhenEnded(end + 6_000);
    componentInstance.closeWhenEnded(end + 9_000);
    expect(games.close).toHaveBeenCalledTimes(1);
    componentInstance.closeWhenEnded(end + 14_000);
    expect(games.close).toHaveBeenCalledTimes(2);
  });

  it('should close at once an old game', async () => {
    data$.next(newData(inSeconds(-9_999)));
    const fixture = await enter();
    fixture.componentInstance.closeWhenEnded();
    expect(games.close).toHaveBeenCalledTimes(1);
    expect(games.join).not.toHaveBeenCalled();
    expect(find(fixture, '#collecting')).not.toBeNull();
    data$.next(newData(inSeconds(-9_999), 60, true));
    expect(find(fixture, 'app-group-results')).not.toBeNull();
    expect(find(fixture, '#collecting')).toBeNull();
  });

  it('should give signs of life only during the game', async () => {
    const { componentInstance } = await enter();
    componentInstance.giveSignOfLife();
    expect(games.giveSignOfLife).toHaveBeenCalledOnceWith('ABC234');
    data$.next(newData(inSeconds(-1), 60, true));
    componentInstance.giveSignOfLife();
    expect(games.giveSignOfLife).toHaveBeenCalledTimes(1);
  });
});
