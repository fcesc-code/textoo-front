import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, map, of } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { UserService } from 'src/app/user/services/user.service';
import { Answer } from 'src/app/activities-shared/models/Answer.dto';
import { GroupGameService } from '../../services/group-game.service';
import { emptyGroupScore, toGame, toPlayer } from '../../utils/game.utils';
import { GameComponent } from './game.component';

/** One game in memory, with the same interface as the real service. */
class FakeGames {
  data$: BehaviorSubject<any>;
  writes = 0;
  constructor(data: any) {
    this.data$ = new BehaviorSubject(data);
  }
  get data() {
    return this.data$.value;
  }
  watchGame = (id: string) =>
    this.data$.pipe(map((data) => (data ? toGame(id, data) : null)));
  changeGame = async (id: string, change: any) => {
    const changes = change(toGame(id, this.data));
    if (changes) this.save(changes);
  };
  updateGame = async (_id: string, changes: any) => this.save(changes);
  private save(changes: any) {
    this.writes++;
    const data = structuredClone(this.data);
    for (const [path, value] of Object.entries(changes)) {
      const [field, child] = path.split('.');
      if (child) data[field] = { ...data[field], [child]: value };
      else data[field] = value;
    }
    this.data$.next(data);
  }
}

describe('group-sync > components > game > GameComponent', () => {
  let games: FakeGames;
  let userId: string;
  const router = { navigateByUrl: jasmine.createSpy('navigateByUrl') };
  // The clock of the game never lets the fixture become stable.
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  const inSeconds = (seconds: number) =>
    new Date(Date.now() + seconds * 1000).toISOString();
  const newData = (start: string, maxTime = 60) => ({
    title: 'A game',
    info: { type: 'best_option', activityId: 'activity' },
    status: { start, maxTime, closed: false },
    players: [
      toPlayer({ userId: 'anna', userAlias: 'Anna', userAvatar: '' }),
      toPlayer({ userId: 'biel', userAlias: 'Biel', userAvatar: '' }),
    ],
    scores: [],
    groupScores: emptyGroupScore(),
  });
  const answer = (correct: number) =>
    new Answer({
      total: 2,
      correct,
      incorrect: 2 - correct,
      pointsPerQuestion: 5,
      activityId: 'activity',
      userId,
      answers: [],
    });
  const online = () =>
    games.data.players
      .filter((player: any) => player.online)
      .map((player: any) => player.userId);

  const enter = async (
    id: string
  ): Promise<ComponentFixture<GameComponent>> => {
    userId = id;
    const fixture = TestBed.createComponent(GameComponent);
    fixture.detectChanges();
    await settle();
    fixture.detectChanges();
    return fixture;
  };
  const text = (fixture: ComponentFixture<GameComponent>) => {
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(async () => {
    router.navigateByUrl.calls.reset();
    games = new FakeGames(newData(inSeconds(600)));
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
          provide: UserService,
          useValue: {
            getUSerById: (id: string) =>
              of({ _id: id, alias: id.toUpperCase(), avatar: '' }),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'game' } } },
        },
      ],
    }).compileComponents();
  });

  it('should send to the login who has no session', async () => {
    await enter('');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
    expect(games.writes).toBe(0);
  });

  it('should tell when the game does not exist', async () => {
    games = new FakeGames(null);
    const fixture = await enter('anna');
    expect(text(fixture).querySelector('#gameNotFound')).not.toBeNull();
  });

  it('should wait for the start of the game', async () => {
    const element = text(await enter('anna'));
    expect(element.querySelector('app-countdown')).not.toBeNull();
    expect(element.querySelector('app-play-best-option')).toBeNull();
  });

  it('should connect the players, invited or not, and disconnect them', async () => {
    const anna = await enter('anna');
    await enter('biel');
    await enter('carla');
    expect(online()).toEqual(['anna', 'biel', 'carla']);
    anna.destroy();
    expect(online()).toEqual(['biel', 'carla']);
  });

  it('should disconnect who closes the tab', async () => {
    await enter('anna');
    window.dispatchEvent(new Event('pagehide'));
    expect(online()).toEqual([]);
  });

  it('should show the activity, but not the results, while playing', async () => {
    games = new FakeGames(newData(inSeconds(-1)));
    const element = text(await enter('anna'));
    expect(element.querySelector('app-play-best-option')).not.toBeNull();
    expect(element.querySelector('app-group-results')).toBeNull();
  });

  it('should save the answers of all the players, once each', async () => {
    games = new FakeGames(newData(inSeconds(-1)));
    const anna = await enter('anna');
    const annaAnswer = answer(1);
    const biel = await enter('biel');
    const bielAnswer = answer(2);
    anna.componentInstance.onAnswerEvent(annaAnswer);
    biel.componentInstance.onAnswerEvent(bielAnswer);
    anna.componentInstance.onAnswerEvent(annaAnswer);
    await settle();
    expect(games.data.scores.map((score: any) => score.userId)).toEqual([
      'anna',
      'biel',
    ]);
  });

  it('should tell when the answer cannot be saved', async () => {
    games = new FakeGames(newData(inSeconds(-1)));
    const fixture = await enter('anna');
    games.changeGame = () => Promise.reject(new Error('offline'));
    fixture.componentInstance.onAnswerEvent(answer(1));
    await settle();
    expect(text(fixture).querySelector('[role=alert]')).not.toBeNull();
  });

  it('should collect the answers just before the end of the time', async () => {
    games = new FakeGames(newData(inSeconds(-1)));
    const { componentInstance } = await enter('anna');
    const player = jasmine.createSpyObj('player', ['finish']);
    (componentInstance as any).player = player;
    componentInstance.collectAnswers(Date.now() + 50_000);
    expect(player.finish).not.toHaveBeenCalled();
    componentInstance.collectAnswers(Date.now() + 57_500);
    expect(player.finish).toHaveBeenCalledTimes(1);
  });

  it('should save the results once and show them at the end', async () => {
    games = new FakeGames(newData(inSeconds(-1)));
    const anna = await enter('anna');
    const biel = await enter('biel');
    anna.componentInstance.onAnswerEvent(answer(2));
    await settle();
    games.data$.next({
      ...games.data,
      status: { ...games.data.status, start: inSeconds(-61) },
    });
    const before = games.writes;
    anna.componentInstance.closeWhenEnded();
    biel.componentInstance.closeWhenEnded();
    await settle();
    expect(games.writes).toBe(before + 1);
    expect(games.data.status.closed).toBe(true);
    expect(games.data.groupScores.leaderboard.length).toBe(1);
    expect(text(anna).querySelector('app-group-results')).not.toBeNull();
    expect(text(biel).querySelector('app-group-results')).not.toBeNull();
  });

  it('should disconnect a player who stops giving signs of life', async () => {
    const anna = await enter('anna');
    const biel = await enter('biel');
    const later = Date.now() + 91_000;
    anna.componentInstance.disconnectSilentPlayers(Date.now() + 60_000);
    expect(online()).toEqual(['anna', 'biel']);
    // Without its session, the component of Biel cannot connect again.
    (biel.componentInstance as any).user = null;
    anna.componentInstance.disconnectSilentPlayers(later);
    await settle();
    expect(online()).toEqual(['anna']);
  });

  it('should keep a player who gives signs of life', async () => {
    const anna = await enter('anna');
    const biel = await enter('biel');
    const now = Date.now();
    biel.componentInstance.giveSignOfLife();
    anna.componentInstance.readSignsOfLife(now + 80_000);
    expect(games.data.seen.biel).toBeGreaterThan(0);
    anna.componentInstance.disconnectSilentPlayers(now + 60_000);
    await settle();
    expect(online()).toContain('biel');
  });
});
