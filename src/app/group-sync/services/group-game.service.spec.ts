import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import {
  disableNetwork,
  doc,
  Firestore,
  getFirestore,
  provideFirestore,
  setDoc,
} from '@angular/fire/firestore';
import { filter, firstValueFrom } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { environment } from 'src/environments/environment';
import { API_URL } from 'src/routes/API_ROUTES';
import { GroupGameService } from './group-game.service';

/* Firestore works on its local copy: the tests never reach the database */
describe('group-sync > services > groupGameService', () => {
  const START = '2030-01-01T10:00:00.000Z';
  const GAMES = `${API_URL}/games`;
  let service: GroupGameService;
  let http: HttpTestingController;

  // Without network the promise is pending, but the local copy is ready.
  const write = (id: string, title: string) =>
    TestBed.runInInjectionContext(() => {
      setDoc(doc(TestBed.inject(Firestore), `games/${id}`), {
        title,
        status: { start: START },
      });
    });
  const input = {
    title: 'A game',
    activityId: 'activity',
    start: START,
    maxTime: 60,
    players: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        provideFirebaseApp(() => initializeApp(environment.firebase)),
        provideFirestore(() => {
          const db = getFirestore();
          disableNetwork(db);
          return db;
        }),
        { provide: AuthService, useValue: { getToken: () => 'a-token' } },
      ],
    });
    service = TestBed.inject(GroupGameService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should tell the changes of the game to those who watch it', async () => {
    write('WATCH2', 'Before');
    const changed = firstValueFrom(
      service
        .watchGame('WATCH2')
        .pipe(filter((game) => game?.title === 'Changed'))
    );
    write('WATCH2', 'Changed');
    const game = await changed;
    expect(game?.id).toBe('WATCH2');
    expect(game?.status.start).toEqual(new Date(START));
    expect(game?.players).toEqual([]);
  });

  it('should ask the API for my games', async () => {
    const games = service.getMyGames();
    http
      .expectOne({ method: 'GET', url: GAMES })
      .flush([{ id: 'ABC234', title: 'Mine', status: { start: START } }]);
    const [game] = await games;
    expect(game.id).toBe('ABC234');
    expect(game.status.start).toEqual(new Date(START));
  });

  it('should create, change and delete a game with the API', async () => {
    const code = service.createGame(input);
    const created = http.expectOne({ method: 'POST', url: GAMES });
    expect(created.request.body).toEqual(input);
    created.flush({ code: 'ABC234' });
    expect(await code).toBe('ABC234');

    const updated = service.updateGame('ABC234', input);
    http.expectOne({ method: 'PUT', url: `${GAMES}/ABC234` }).flush(null);
    await updated;

    const deleted = service.deleteGame('ABC234');
    http.expectOne({ method: 'DELETE', url: `${GAMES}/ABC234` }).flush(null);
    await deleted;
  });

  it('should join and answer, and give the reason when it fails', async () => {
    const joined = service.join('ABC234');
    http
      .expectOne(`${GAMES}/ABC234/join`)
      .flush({ answered: false, now: 1 });
    expect((await joined).answered).toBeFalse();

    const played = { activityId: 'activity', seconds: 1, game: true };
    const answered = service.answer('ABC234', played);
    http
      .expectOne(`${GAMES}/ABC234/answer`)
      .flush({ message: 'No' }, { status: 409, statusText: 'Conflict' });
    await expectAsync(answered).toBeRejectedWith({
      status: 409,
      message: 'No',
    });
  });

  it('should tell the rest also while the page is closing', async () => {
    const send = spyOn(window, 'fetch').and.resolveTo(new Response());
    await service.giveSignOfLife('ABC234');
    await service.leave('ABC234');
    await service.close('A/B');
    expect(send.calls.allArgs().map(([url]) => url)).toEqual([
      `${GAMES}/ABC234/here`,
      `${GAMES}/ABC234/leave`,
      `${GAMES}/A%2FB/close`,
    ]);
    const { method, keepalive, headers } = send.calls.first().args[1]!;
    expect([method, keepalive]).toEqual(['POST', true]);
    expect(headers).toEqual({ Authorization: 'Bearer a-token' });
    send.and.resolveTo(new Response(null, { status: 500 }));
    await expectAsync(service.leave('ABC234')).toBeRejected();
  });
});
