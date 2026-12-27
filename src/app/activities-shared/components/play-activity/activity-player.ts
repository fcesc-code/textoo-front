import {
  Directive,
  EventEmitter,
  HostListener,
  inject,
  Input,
  Output,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, CanDeactivateFn } from '@angular/router';
import { finalize, Observable, of } from 'rxjs';
import { PlayedActivity } from 'src/app/progress/services/results.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { pageTitle } from 'src/app/shared/services/page-title.strategy';
import { ActivityConstructor } from '../../models/Activity.dto';
import { ActivitiesSharedService } from '../../services/activities-shared.service';

/** Where to go from an activity: to the class it was opened from, if any. */
export function wayBack(room?: string | null) {
  return room
    ? { path: ['/classes', room], name: 'La classe', text: 'Tornar a la classe' }
    : { path: ['/home'], name: 'Activitats', text: 'Més activitats' };
}

/** What is the same for all the types: not losing what was answered. */
@Directive()
export abstract class ActivityPlayer<T = ActivityConstructor> {
  @Input() multiplayer = false;
  @Output() answerEvent = new EventEmitter<PlayedActivity>();
  completed = false;
  /** Asking for the solutions. */
  checking = false;
  checkError = '';
  /** What was answered. */
  played!: PlayedActivity;
  readonly way = wayBack(
    inject(ActivatedRoute, { optional: true })?.snapshot?.queryParamMap?.get(
      'class'
    )
  );
  protected startedAt = Date.now();
  private activities = inject(ActivitiesSharedService);
  private shared = inject(SharedService);
  private confirmService = inject(ConfirmService);
  private title = inject(Title);

  protected abstract readAnswers(): PlayedActivity;
  /** Shows how it has gone. */
  protected abstract correct(solved: T): void;
  protected abstract hasAnswers(): boolean;

  /** In a game, the solutions do not arrive here: the API corrects. */
  getResults(): void {
    if (this.checking || this.completed) return;
    this.played = this.readAnswers();
    if (this.multiplayer) {
      this.completed = true;
      this.answerEvent.emit(this.played);
      return;
    }
    this.checking = true;
    this.checkError = '';
    this.activities
      .getSolutions<T>(this.played.activityId)
      .pipe(finalize(() => (this.checking = false)))
      .subscribe({
        next: (solved) => {
          this.correct(solved);
          this.completed = true;
        },
        error: (error) => (this.checkError = this.shared.errorMessage(error)),
      });
  }

  replay(): void {
    this.completed = false;
    this.startedAt = Date.now();
  }

  protected whatWasPlayed(activityId: string) {
    const seconds = Math.round((Date.now() - this.startedAt) / 1000);
    return {
      activityId,
      // A page can be open for days, or the clock can change.
      seconds: Math.min(Math.max(seconds, 0), 86_400),
      game: this.multiplayer,
    };
  }

  canLeave(): Observable<boolean> {
    if (!this.unfinished()) return of(true);
    return this.confirmService.ask({
      title: "Vols sortir de l'activitat?",
      text: 'Encara no has validat les respostes i es perdran.',
      yes: 'Sortir',
      no: 'Continuar',
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  askBeforeClosing(event: Event): void {
    if (this.unfinished()) event.preventDefault();
  }

  /** When the time is over, what is already answered counts. */
  finish(): void {
    if (this.unfinished()) this.getResults();
  }

  protected showTitle(title: string): void {
    // In a game, the page has the title of the game.
    if (!this.multiplayer) this.title.setTitle(pageTitle(title));
  }

  private unfinished(): boolean {
    return !this.completed && this.hasAnswers();
  }
}

export const askBeforeLosingAnswers: CanDeactivateFn<ActivityPlayer> = (
  player
) => player.canLeave();
