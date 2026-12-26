import { Directive, HostListener, inject, Input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { CanDeactivateFn } from '@angular/router';
import { Observable, of } from 'rxjs';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { pageTitle } from 'src/app/shared/services/page-title.strategy';

/** What is the same for all the types: not losing what was answered. */
@Directive()
export abstract class ActivityPlayer {
  @Input() multiplayer = false;
  completed = false;
  private confirmService = inject(ConfirmService);
  private title = inject(Title);

  /** Corrects the answers and shows the results. */
  abstract getResults(): void;
  protected abstract hasAnswers(): boolean;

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
