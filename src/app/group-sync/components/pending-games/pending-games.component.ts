import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { PendingGame } from '../../interfaces/game.dto';
import { Player } from '../../interfaces/player.dto';
import { GroupGameService } from '../../services/group-game.service';

const ASK_EVERY = 30_000;
const SIGN_OF_LIFE_EVERY = 20_000;
/** Before, being in this page does not mean to be waiting for the game. */
const CONNECT_BEFORE = 15 * 60_000;

interface Waiting extends PendingGame {
  /** In the clock of this computer. */
  startsAt: Date;
  players: Player[];
}

/**
 * The games where somebody has invited us. The others see that we are here
 * before the next one, and we come in when it starts.
 */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-pending-games',
  templateUrl: './pending-games.component.html',
})
export class PendingGamesComponent implements OnInit, OnDestroy {
  games: Waiting[] = [];
  /** The code of the game where the others see us. */
  connected = '';
  private userId = '';
  private watched = new Map<string, Subscription>();
  private subscriptions = new Subscription();

  constructor(
    private authService: AuthService,
    private db: GroupGameService,
    private router: Router,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.userId = this.authService.getUser().userId;
    if (!this.userId) return;
    this.ask();
    this.subscriptions.add(interval(ASK_EVERY).subscribe(() => this.ask()));
    this.subscriptions.add(interval(1000).subscribe(() => this.tick()));
    this.subscriptions.add(
      interval(SIGN_OF_LIFE_EVERY).subscribe(() => {
        if (this.connected) this.try(this.db.giveSignOfLife(this.connected));
      })
    );
  }

  // Closing the tab does not destroy the component.
  @HostListener('window:pagehide')
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.watched.forEach((watching) => watching.unsubscribe());
    this.leave();
  }

  hasStarted({ startsAt }: Waiting): boolean {
    return startsAt.getTime() <= Date.now();
  }

  others({ players }: Waiting): Player[] {
    return players.filter(({ userId }) => userId !== this.userId);
  }

  here(game: Waiting): Player[] {
    return this.others(game).filter(({ online }) => online);
  }

  enter(code: string): void {
    // We go on being there: the page of the game takes it from here.
    if (this.connected === code) this.connected = '';
    this.router.navigateByUrl(`/games/play/${code}`);
  }

  async ask(): Promise<void> {
    try {
      const { games, now } = await this.db.getPendingGames();
      if (this.subscriptions.closed) return;
      const late = now - Date.now();
      this.games = games.map((game) => ({
        ...game,
        startsAt: new Date(new Date(game.start).getTime() - late),
        players: this.find(game.code)?.players ?? [],
      }));
      this.watch();
      this.tick();
    } catch (error) {
      // The code can still be written, and it will be asked for again.
      this.sharedService.errorLog(error);
    }
  }

  tick(): void {
    const mine = this.find(this.connected);
    if (mine && this.hasStarted(mine)) {
      this.enter(mine.code);
      return;
    }
    const next = this.games.find((game) => !this.hasStarted(game));
    const soon =
      next && next.startsAt.getTime() - Date.now() <= CONNECT_BEFORE
        ? next.code
        : '';
    if (soon === this.connected) return;
    this.leave();
    this.connected = soon;
    if (soon) this.try(this.db.join(soon));
  }

  /** Who is there, at once. */
  private watch(): void {
    const codes = this.games.map(({ code }) => code);
    for (const [code, watching] of this.watched) {
      if (codes.includes(code)) continue;
      watching.unsubscribe();
      this.watched.delete(code);
    }
    for (const code of codes) {
      if (this.watched.has(code)) continue;
      const watching = this.db.watchGame(code).subscribe({
        next: (game) => {
          const waiting = this.find(code);
          if (waiting) waiting.players = game?.players ?? [];
        },
        error: (error) => this.sharedService.errorLog(error),
      });
      this.watched.set(code, watching);
    }
  }

  private find(code: string): Waiting | undefined {
    return this.games.find((game) => game.code === code);
  }

  private leave(): void {
    if (this.connected) this.try(this.db.leave(this.connected));
    this.connected = '';
  }

  private try(request: Promise<unknown>): void {
    request.catch((error) => this.sharedService.errorLog(error));
  }
}
