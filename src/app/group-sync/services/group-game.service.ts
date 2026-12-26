import {
  EnvironmentInjector,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import { Observable } from 'rxjs';
import { Game, newGame } from '../interfaces/game.dto';
import { newGameCode } from '../utils/game-code';
import { toGame } from '../utils/game.utils';
import {
  collection,
  deleteDoc,
  doc,
  DocumentReference,
  Firestore,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  updateDoc,
  where,
} from '@angular/fire/firestore';

const ATTEMPTS = 5;

@Injectable({
  providedIn: 'root',
})
export class GroupGameService {
  private collection = 'games';

  constructor(private db: Firestore, private injector: EnvironmentInjector) {}

  getGamesByUser(userId: string): Promise<Game[]> {
    return this.run(async () => {
      const snapshot = await getDocs(
        query(
          collection(this.db, this.collection),
          where('status.organizer', '==', userId)
        )
      );
      return snapshot.docs.map((game) => toGame(game.id, game.data()));
    });
  }

  getGame(gameId: string): Promise<Game | null> {
    return this.run(async () => {
      const snapshot = await getDoc(this.gameDoc(gameId));
      return snapshot.exists() ? toGame(gameId, snapshot.data()) : null;
    });
  }

  /** Emits the game each time that it changes, or null if it does not exist. */
  watchGame(gameId: string): Observable<Game | null> {
    return new Observable((observer) =>
      this.run(() =>
        onSnapshot(this.gameDoc(gameId), {
          next: (snapshot) =>
            observer.next(
              snapshot.exists() ? toGame(gameId, snapshot.data()) : null
            ),
          error: (error) => observer.error(error),
        })
      )
    );
  }

  /**
   * Applies a change on the latest version of the game. Several players change
   * it at the same time, so nobody must write from the copy they have.
   */
  changeGame(
    gameId: string,
    change: (game: Game) => Partial<Game> | null
  ): Promise<void> {
    return this.run(() =>
      runTransaction(this.db, async (transaction) => {
        const ref = this.gameDoc(gameId);
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists()) return;
        const changes = change(toGame(gameId, snapshot.data()));
        if (changes) transaction.update(ref, changes as any);
      })
    );
  }

  deleteGame(gameId: string): Promise<void> {
    return this.run(() => deleteDoc(this.gameDoc(gameId)));
  }

  /** Returns the code that the players need to enter. */
  async createGame(game: newGame): Promise<string> {
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const code = newGameCode();
      if (await this.createWith(code, game)) return code;
    }
    throw new Error('There is no free code for the game');
  }

  /** Only if nobody has the same code. */
  private createWith(code: string, game: newGame): Promise<boolean> {
    return this.run(() =>
      runTransaction(this.db, async (transaction) => {
        const ref = this.gameDoc(code);
        if ((await transaction.get(ref)).exists()) return false;
        transaction.set(ref, game);
        return true;
      })
    );
  }

  updateGame(gameId: string, data: Partial<Game>): Promise<void> {
    return this.run(() => updateDoc(this.gameDoc(gameId), data as any));
  }

  private gameDoc(gameId: string): DocumentReference {
    return this.run(() => doc(this.db, `${this.collection}/${gameId}`));
  }

  // AngularFire needs the injection context to run change detection afterwards.
  private run<T>(action: () => T): T {
    return runInInjectionContext(this.injector, action);
  }
}
