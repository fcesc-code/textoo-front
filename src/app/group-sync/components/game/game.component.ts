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
import { Game } from '../../interfaces/game.dto';
import { GroupGameService } from '../../services/group-game.service';
import { Failure, SharedService } from 'src/app/shared/services/shared.service';
import { ActivityPlayer } from 'src/app/activities-shared/components/play-activity/activity-player';
import { ActivityType } from 'src/app/activities-shared/models/Activity.dto';
import { PlayedActivity } from 'src/app/progress/services/results.service';
import { toGameCode } from '../../utils/game-code';
import {
  endOf,
  EXTRA_TIME,
  hasEnded,
  hasStarted,
  isOnline,
} from '../../utils/game.utils';

const SIGN_OF_LIFE_EVERY = 20_000;
/* The answers have to arrive before anybody closes the game */
const COLLECT_BEFORE = 2_000;
/* So that all the players do not ask for it at once */
const SPREAD = 3_000;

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
  answerStatus = '';
  unsent: PlayedActivity | null = null;
  /** In this game, before opening this page. */
  answeredBefore = false;
  activityTypes = ActivityType;
  multiplayer = true;
  @ViewChild('player') private player?: ActivityPlayer;
  protected gameId = '';
  private userId = '';
  private subscriptions = new Subscription();
  private connecting = false;
  private arrived = false;
  /** The others see that this player is here. */
  private shown = false;
  private left = false;
  private closeAt = 0;
  /** What the clock of this computer has to add to be the one of the API. */
  private late = 0;

  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private sharedService: SharedService,
    private db: GroupGameService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.gameId = toGameCode(
      this.activatedRoute.snapshot.paramMap.get('id') || ''
    );
    this.userId = this.authService.getUser().userId;
    if (!this.userId) {
      this.router.navigateByUrl('/login');
      return;
    }
    if (!this.gameId) return;

    this.subscriptions.add(
      this.db.watchGame(this.gameId).subscribe({
        next: (game) => {
          this.game = game;
          this.notFound = !game;
          this.connect();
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
      interval(SIGN_OF_LIFE_EVERY).subscribe(() => this.giveSignOfLife())
    );
  }

  // Closing the tab does not destroy the component.
  @HostListener('window:pagehide')
  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.left || !this.arrived || !this.game || this.hasEnded()) return;
    this.left = true;
    this.db
      .leave(this.gameId)
      .catch((error) => this.sharedService.errorLog(error));
  }

  hasStarted(): boolean {
    return !!this.game && hasStarted(this.game, this.now());
  }

  hasEnded(): boolean {
    return !!this.game && hasEnded(this.game, this.now());
  }

  /** After joining: some activities are only for the players. */
  showActivity(): boolean {
    return this.arrived && !this.answeredBefore && !this.hasEnded();
  }

  /** In the clock of this computer. */
  getStartDate(): Date {
    return new Date(this.game!.status.start.getTime() - this.late);
  }

  getEndDate(): Date {
    return new Date(endOf(this.game!) - this.late);
  }

  lessThanTwoMinutesToStart(): boolean {
    return this.getStartDate().getTime() <= Date.now() + 2 * 60 * 1000;
  }

  /** Joins the game, also those who have the code but were not invited. */
  async connect(): Promise<void> {
    if (!this.game || this.connecting || this.left || this.hasEnded()) return;
    if (this.arrived) {
      const online = isOnline(this.game, this.userId);
      const lost = this.shown && !online;
      this.shown = online;
      // It can take a moment to appear after joining.
      if (!lost) return;
    }
    this.connecting = true;
    try {
      const { answered, now } = await this.db.join(this.gameId);
      this.late = now - Date.now();
      // Later, the page already shows what was answered.
      if (!this.arrived) this.answeredBefore = answered;
      this.arrived = true;
      this.feedback = '';
    } catch (error) {
      this.feedback = this.sharedService.errorMessage(error as Failure);
      this.sharedService.errorLog(error);
    } finally {
      this.connecting = false;
    }
  }

  giveSignOfLife(): void {
    if (!this.game || this.hasEnded()) return;
    if (!this.arrived) {
      this.connect();
      return;
    }
    this.db
      .giveSignOfLife(this.gameId)
      .catch((error) => this.sharedService.errorLog(error));
  }

  async onAnswerEvent(played: PlayedActivity): Promise<void> {
    this.unsent = null;
    this.answerStatus = 'Enviant la resposta...';
    try {
      const { repeated, points, maxPoints } = await this.db.answer(this.gameId, played);
      this.answerStatus = repeated
        ? 'Ja havies respost: compta la primera resposta.'
        : `Resposta enviada: ${points.toLocaleString('ca')} de ${maxPoints} punts.`;
    } catch (error) {
      this.answerStatus = '';
      this.unsent = played;
      this.feedback = `La teva resposta no s'ha enviat. ${this.sharedService.errorMessage(
        error as Failure
      )}`;
      this.sharedService.errorLog(error);
    }
  }

  sendAgain(): void {
    if (!this.unsent) return;
    this.feedback = '';
    this.onAnswerEvent(this.unsent);
  }

  /** Just before the end, what is answered is sent without having to validate. */
  collectAnswers(now = this.now()): void {
    if (!this.game?.status.maxTime || !hasStarted(this.game, now)) return;
    if (endOf(this.game) - now <= COLLECT_BEFORE) this.player?.finish();
  }

  /** The API closes the game when somebody asks for it after the end. */
  closeWhenEnded(now = this.now()): void {
    if (!this.game || this.game.status.closed || !hasEnded(this.game, now)) {
      return;
    }
    const lastAnswers = endOf(this.game) + EXTRA_TIME;
    if (!this.closeAt) {
      this.closeAt =
        now >= lastAnswers ? now : now + COLLECT_BEFORE + this.anyDelay();
    }
    if (now < this.closeAt) return;
    this.closeAt = Math.max(lastAnswers, now + SPREAD) + this.anyDelay();
    this.db
      .close(this.gameId)
      .catch((error) => this.sharedService.errorLog(error));
  }

  private anyDelay(): number {
    return Math.random() * SPREAD;
  }

  private now(): number {
    return Date.now() + this.late;
  }
}
