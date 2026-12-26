import { TestBed } from '@angular/core/testing';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import {
  addDoc,
  collection,
  disableNetwork,
  Firestore,
  getFirestore,
  provideFirestore,
} from '@angular/fire/firestore';
import { filter, firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { emptyGroupScore } from '../utils/game.utils';
import { GroupGameService } from './group-game.service';

/* Firestore works on its local copy: the tests never reach the database */
describe('group-sync > services > groupGameService', () => {
  let service: GroupGameService;
  const newGame = (organizer: string): any => ({
    title: 'A game',
    info: {},
    status: { organizer, start: '2030-01-01T10:00:00.000Z', maxTime: 60 },
    players: [],
    scores: [],
    groupScores: emptyGroupScore(),
  });
  const create = async (organizer: string) => {
    // Without network the promise is pending, but the local copy is ready.
    TestBed.runInInjectionContext(() =>
      addDoc(collection(TestBed.inject(Firestore), 'games'), newGame(organizer))
    );
    return (await service.getGamesByUser(organizer))[0];
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideFirebaseApp(() => initializeApp(environment.firebase)),
        provideFirestore(() => {
          const db = getFirestore();
          disableNetwork(db);
          return db;
        }),
      ],
    });
    service = TestBed.inject(GroupGameService);
  });

  it('should return the games of the organizer, with id and dates', async () => {
    const game = await create('organizer-1');
    expect(game.id.length).toBe(20);
    expect(game.status.start).toEqual(new Date('2030-01-01T10:00:00.000Z'));
    expect(await service.getGamesByUser('somebody else')).toEqual([]);
  });

  it('should tell the changes of the game to those who watch it', async () => {
    const { id } = await create('organizer-2');
    const changed = firstValueFrom(
      service.watchGame(id).pipe(filter((game) => game?.title === 'Changed'))
    );
    service.updateGame(id, { title: 'Changed' });
    expect((await changed)?.id).toBe(id);
  });

  it('should delete the game', async () => {
    const { id } = await create('organizer-3');
    service.deleteGame(id);
    expect(await service.getGamesByUser('organizer-3')).toEqual([]);
  });

  it('should try another code when somebody has the same', async () => {
    const createWith = spyOn(service as any, 'createWith');
    createWith.and.returnValues(Promise.resolve(false), Promise.resolve(true));
    const code = await service.createGame(newGame('organizer-4'));
    const used = createWith.calls.allArgs().map(([first]) => first);
    expect(used.length).toBe(2);
    expect(code).toBe(used[1] as string);
  });

  it('should not try for ever', async () => {
    spyOn(service as any, 'createWith').and.resolveTo(false);
    await expectAsync(
      service.createGame(newGame('organizer-5'))
    ).toBeRejected();
  });
});
