import {
  EnvironmentInjector,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import { Game, newGame } from '../interfaces/game.dto';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  Firestore,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root',
})
export class GroupGameService {
  private collection = 'games';
  refs: any;

  constructor(private db: Firestore, private injector: EnvironmentInjector) {
    this.refs = {
      gamesCol: collection(this.db, `${this.collection}`),
      gamesColByUser: (userId: string) =>
        this.run(() =>
          getDocs(
            query(
              collection(this.db, `${this.collection}`),
              where('status.organizer', '==', userId)
            )
          )
        ),
      gameDocOnce: async (gameId: string) =>
        await this.run(() =>
          getDoc(doc(this.db, `${this.collection}/${gameId}`))
        ),
      gameUsersCol: (gameId: string) =>
        this.run(() =>
          collection(this.db, `${this.collection}/${gameId}/users`)
        ),
      gameScoresCol: (gameId: string) =>
        this.run(() =>
          collection(this.db, `${this.collection}/${gameId}/scores`)
        ),
      gameDoc: (gameId: string) =>
        this.run(() => doc(this.db, `${this.collection}/${gameId}`)),
    };
  }

  // AngularFire needs the injection context to run change detection afterwards.
  private run<T>(action: () => T): T {
    return runInInjectionContext(this.injector, action);
  }

  deleteGame(gameId: string): any {
    return this.run(() =>
      deleteDoc(doc(this.db, `${this.collection}/${gameId}`))
    );
  }

  createGame(game: newGame): any {
    return this.run(() => addDoc(this.refs.gamesCol, game));
  }

  updateGame(gameId: string, data: Partial<Game>): any {
    return this.run(() =>
      updateDoc(doc(this.db, `${this.collection}/${gameId}`), data)
    );
  }
}
