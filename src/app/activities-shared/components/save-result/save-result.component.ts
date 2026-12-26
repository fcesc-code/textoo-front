import { ChangeDetectionStrategy, Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/auth/services/auth.service';
import {
  PlayedActivity,
  ResultsService,
} from 'src/app/progress/services/results.service';
import { SharedService } from 'src/app/shared/services/shared.service';

/** Saves the result when it appears, and says how it has gone. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-save-result',
  template: `
    @if (visitor) {
      <p class="mt-4 text-center sm:text-right">
        Aquest resultat no es desa.
        <a
          class="font-semibold text-emerald-800 underline"
          routerLink="/login"
          [queryParams]="{ returnUrl: address }"
          >Entra</a
        >
        o
        <a
          class="font-semibold text-emerald-800 underline"
          routerLink="/user/register"
          >crea un compte</a
        >
        per veure com avances.
      </p>
    }
    <p class="mt-4 text-center sm:text-right" role="status">{{ message }}</p>
    @if (error) {
      <p class="mt-4 text-center sm:text-right text-red-800" role="alert">
        El resultat no s'ha desat. {{ error }}
        <button type="button" class="underline font-semibold" (click)="save()">
          Torna-ho a provar
        </button>
      </p>
    }
  `,
})
export class SaveResultComponent implements OnInit {
  @Input() played!: PlayedActivity;
  message = '';
  error = '';
  visitor = false;
  address = '';

  constructor(
    private resultsService: ResultsService,
    private sharedService: SharedService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.visitor = !this.authService.getToken();
    this.address = this.router.url;
    if (!this.visitor) this.save();
  }

  // Not cancelled when leaving the page: it has to be saved anyway.
  save(): void {
    this.error = '';
    this.message = 'Desant el resultat...';
    this.resultsService.save(this.played).subscribe({
      next: () => (this.message = 'Resultat desat.'),
      error: (error) => {
        this.message = '';
        this.error = this.sharedService.errorMessage(error);
      },
    });
  }
}
