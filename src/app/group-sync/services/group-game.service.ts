import { HttpClient } from '@angular/common/http';
import {
  EnvironmentInjector,
  Injectable,
  runInInjectionContext,
} from '@angular/core';
import {
  doc,
  DocumentReference,
  Firestore,
  getDoc,
  onSnapshot,
} from '@angular/fire/firestore';
import { catchError, firstValueFrom, Observable } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { PlayedActivity } from 'src/app/progress/services/results.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { API_CONTROLLERS, API_URL } from 'src/routes/API_ROUTES';
import {
  Game,
  GameArrival,
  GameInput,
  PendingGames,
  SavedAnswer,
} from '../interfaces/game.dto';
import { toGame } from '../utils/game.utils';

/** The games are seen in Firestore, but only the API can change them. */
@Injectable({
  providedIn: 'root',
})
export class GroupGameService {
  private collection = 'games';
  private API = `${API_URL}/${API_CONTROLLERS.games}`;

  constructor(
    private db: Firestore,
    private injector: EnvironmentInjector,
    private http: HttpClient,
    private authService: AuthService,
    private sharedService: SharedService
  ) {}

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

  /** Those where I am invited. It is asked for often: without the spinner. */
  async getPendingGames(): Promise<PendingGames> {
    return (await this.quietly('GET', `${this.API}/pending`)).json();
  }

  /** Those that I organize. */
  async getMyGames(): Promise<Game[]> {
    const games = await this.ask(this.http.get<Game[]>(this.API));
    return games.map((game) => toGame(game.id, game));
  }

  /** Returns the code that the players need to enter. */
  async createGame(game: GameInput): Promise<string> {
    const { code } = await this.ask(
      this.http.post<{ code: string }>(this.API, game)
    );
    return code;
  }

  /** The game starts again. */
  async updateGame(gameId: string, game: GameInput): Promise<void> {
    await this.ask(this.http.put(this.address(gameId), game));
  }

  async deleteGame(gameId: string): Promise<void> {
    await this.ask(this.http.delete(this.address(gameId)));
  }

  join(gameId: string): Promise<GameArrival> {
    return this.ask(
      this.http.post<GameArrival>(this.address(gameId, 'join'), {})
    );
  }

  answer(gameId: string, played: PlayedActivity): Promise<SavedAnswer> {
    return this.ask(
      this.http.post<SavedAnswer>(this.address(gameId, 'answer'), played)
    );
  }

  /** Without it, the others would see that the player has left. */
  giveSignOfLife(gameId: string): Promise<void> {
    return this.tell(gameId, 'here');
  }

  leave(gameId: string): Promise<void> {
    return this.tell(gameId, 'leave');
  }

  /** The API closes the game only if it has to. */
  close(gameId: string): Promise<void> {
    return this.tell(gameId, 'close');
  }

  private ask<T>(request: Observable<T>): Promise<T> {
    return firstValueFrom(
      request.pipe(catchError(this.sharedService.handleError))
    );
  }

  /** Without the spinner, and also while the page is closing. */
  private async tell(gameId: string, what: string): Promise<void> {
    await this.quietly('POST', this.address(gameId, what));
  }

  private async quietly(method: string, address: string): Promise<Response> {
    const response = await fetch(address, {
      method,
      keepalive: true,
      headers: { Authorization: `Bearer ${this.authService.getToken()}` },
    });
    if (response.ok) return response;
    throw new Error(`The API answered ${response.status} to ${address}`);
  }

  private address(gameId: string, action = ''): string {
    const game = `${this.API}/${encodeURIComponent(gameId)}`;
    return action ? `${game}/${action}` : game;
  }

  private gameDoc(gameId: string): DocumentReference {
    return this.run(() => doc(this.db, `${this.collection}/${gameId}`));
  }

  // AngularFire needs the injection context to run change detection afterwards.
  private run<T>(action: () => T): T {
    return runInInjectionContext(this.injector, action);
  }
}
