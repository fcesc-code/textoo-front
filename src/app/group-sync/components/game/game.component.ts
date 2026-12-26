import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/auth/services/auth.service';
import { UserService } from 'src/app/user/services/user.service';
import { Game } from '../../interfaces/game.dto';
import { PublicUser } from '../../interfaces/player.dto';
import { GroupGameService } from '../../services/group-game.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ActivityPlayer } from 'src/app/activities-shared/components/play-activity/activity-player';
import { ActivityType } from 'src/app/activities-shared/models/Activity.dto';
import { Answer } from 'src/app/activities-shared/models/Answer.dto';
import { toGameCode } from '../../utils/game-code';
import {
  addScore,
  calculateGroupScores,
  connectPlayer,
  disconnectIfSilent,
  disconnectPlayer,
  hasEnded,
  hasStarted,
} from '../../utils/game.utils';

/* Browsers run the timers of hidden tabs only once a minute */
const SIGN_OF_LIFE_EVERY = 20_000;
const SILENT_AFTER = 90_000;
/* The answers have to arrive before anybody closes the game */
const COLLECT_BEFORE = 2_000;

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.sass'],
})
export class GameComponent implements OnInit, OnDestroy {
  game: Game | null = null;
  notFound = false;
  feedback = '';
  activityTypes = ActivityType;
  multiplayer = true;
  @ViewChild('player') private player?: ActivityPlayer;
  protected gameId = '';
  protected user: PublicUser | null = null;
  private subscriptions = new Subscription();
  private connecting = false;
  private closing = false;
  private signs = new Map<string, { seen?: number; at: number }>();

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private activatedRoute: ActivatedRoute,
    private sharedService: SharedService,
    private db: GroupGameService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.gameId = toGameCode(
      this.activatedRoute.snapshot.paramMap.get('id') || ''
    );
    const { userId } = this.authService.getUser();
    if (!userId) {
      this.router.navigateByUrl('/login');
      return;
    }
    if (!this.gameId) return;

    this.subscriptions.add(
      this.userService.getUSerById(userId).subscribe({
        next: (user) => {
          this.user = {
            userId,
            userAlias: user.alias,
            userAvatar: user.avatar,
          };
          this.connectUser();
        },
        error: (error) => this.sharedService.errorLog(error),
      })
    );
    this.subscriptions.add(
      this.db.watchGame(this.gameId).subscribe({
        next: (game) => {
          this.game = game;
          this.notFound = !game;
          this.readSignsOfLife();
          this.connectUser();
        },
        error: (error) => this.sharedService.errorLog(error),
      })
    );
    this.subscriptions.add(
      interval(1000).subscribe(() => {
        this.collectAnswers();
        this.closeWhenEnded();
      })
    );
    this.subscriptions.add(
      interval(SIGN_OF_LIFE_EVERY).subscribe(() => {
        this.giveSignOfLife();
        this.disconnectSilentPlayers();
      })
    );
  }

  // Closing the tab does not destroy the component.
  @HostListener('window:pagehide')
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    this.disconnectUser();
  }

  hasStarted(): boolean {
    return !!this.game && hasStarted(this.game);
  }

  hasEnded(): boolean {
    return !!this.game && hasEnded(this.game);
  }

  getStartDate(): Date {
    return this.game!.status.start;
  }

  getEndDate(): Date {
    const { start, maxTime } = this.game!.status;
    return new Date(start.getTime() + maxTime * 1000);
  }

  lessThanTwoMinutesToStart(): boolean {
    return this.getStartDate().getTime() <= Date.now() + 2 * 60 * 1000;
  }

  /** Joins the game, also those who have the code but were not invited. */
  connectUser(): void {
    const user = this.user;
    if (!user || !this.game || this.connecting || this.hasEnded()) return;
    if (!connectPlayer(this.game, user)) return;
    this.connecting = true;
    this.change((game) => connectPlayer(game, user)).then(
      () => (this.connecting = false)
    );
  }

  disconnectUser(): void {
    const user = this.user;
    if (!user || !this.game) return;
    // There is no time for a transaction while the page is closing.
    const changes = disconnectPlayer(this.game, user.userId);
    if (changes) {
      this.db
        .updateGame(this.gameId, changes)
        .catch((error) => this.sharedService.errorLog(error));
    }
  }

  giveSignOfLife(): void {
    if (!this.user || !this.game || this.hasEnded()) return;
    this.db
      .updateGame(this.gameId, {
        [`seen.${this.user.userId}`]: Date.now(),
      } as Partial<Game>)
      .catch((error) => this.sharedService.errorLog(error));
  }

  /* The clocks of the players may differ: what counts is when it arrives here */
  readSignsOfLife(now = Date.now()): void {
    for (const { userId, online } of this.game?.players || []) {
      const seen = this.game?.seen?.[userId];
      const last = this.signs.get(userId);
      if (!online) this.signs.delete(userId);
      else if (!last || last.seen !== seen)
        this.signs.set(userId, { seen, at: now });
    }
  }

  /** Closing a tab or losing the connection may leave a player online. */
  disconnectSilentPlayers(now = Date.now()): void {
    if (this.hasEnded()) return;
    for (const [userId, { seen, at }] of this.signs) {
      if (userId === this.user?.userId || now - at < SILENT_AFTER) continue;
      this.change((game) => disconnectIfSilent(game, userId, seen));
    }
  }

  onAnswerEvent(answer: Answer): void {
    this.db
      .changeGame(this.gameId, (game) => addScore(game, answer.basicData))
      .catch((error) => {
        this.feedback = "No s'ha pogut desar la teva resposta.";
        this.sharedService.errorLog(error);
      });
  }

  /** Just before the end, what is answered is sent without having to validate. */
  collectAnswers(now = Date.now()): void {
    if (!this.game?.status.maxTime || !this.hasStarted()) return;
    if (this.getEndDate().getTime() - now <= COLLECT_BEFORE) {
      this.player?.finish();
    }
  }

  /** The first player who sees the end of the game saves the results. */
  closeWhenEnded(): void {
    if (!this.game || this.closing || this.game.status.closed) return;
    if (!this.hasEnded()) return;
    this.closing = true;
    this.change((game) =>
      game.status.closed || !hasEnded(game)
        ? null
        : ({
            'status.closed': true,
            groupScores: calculateGroupScores(game),
          } as Partial<Game>)
    ).then(() => (this.closing = false));
  }

  private change(
    change: (game: Game) => Partial<Game> | null
  ): Promise<void> {
    return this.db
      .changeGame(this.gameId, change)
      .catch((error) => this.sharedService.errorLog(error));
  }
}
