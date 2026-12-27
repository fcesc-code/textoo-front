import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';
import { AuthService } from 'src/app/auth/services/auth.service';
import { NoticeService } from 'src/app/shared/services/notice.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ActivitiesGlobalService } from '../../services/activities-global.service';

/** The star of an activity, and how many people have put it. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-favourite',
  template: `
    @if (canChange) {
      <button
        type="button"
        class="inline-flex items-center gap-1 rounded-md px-1 hover:bg-amber-50"
        [attr.aria-pressed]="!!activity.favourite"
        [attr.aria-label]="'Preferida: ' + activity.title"
        [title]="
          activity.favourite ? 'Treure de les preferides' : 'Marcar com a preferida'
        "
        [disabled]="busy"
        (click)="toggle()"
      >
        <mat-icon aria-hidden="true" class="text-amber-700">{{
          activity.favourite ? 'star' : 'star_border'
        }}</mat-icon>
        <span class="tabular-nums">{{ activity.favourites ?? 0 }}</span>
      </button>
    } @else {
      <span
        class="inline-flex items-center gap-1 px-1"
        title="Entra amb el teu compte per marcar les teves preferides"
      >
        <mat-icon aria-hidden="true" class="text-amber-700">star_border</mat-icon>
        <span class="tabular-nums"
          >{{ activity.favourites ?? 0
          }}<span class="sr-only">
            {{ activity.favourites === 1 ? 'persona la té' : 'persones la tenen' }}
            com a preferida</span
          ></span
        >
      </span>
    }
  `,
})
export class FavouriteComponent {
  @Input({ required: true }) activity!: ListedActivity;
  busy = false;

  constructor(
    private activitiesService: ActivitiesGlobalService,
    private authService: AuthService,
    private notice: NoticeService,
    private sharedService: SharedService
  ) {}

  get canChange(): boolean {
    return !!this.authService.getToken();
  }

  toggle(): void {
    const favourite = !this.activity.favourite;
    this.busy = true;
    this.activitiesService
      .setFavourite(this.activity._id, favourite)
      .subscribe({
        next: () => {
          this.busy = false;
          this.activity.favourite = favourite;
          this.activity.favourites =
            (this.activity.favourites ?? 0) + (favourite ? 1 : -1);
          this.notice.say(
            favourite
              ? 'Afegida a les teves preferides.'
              : 'Treta de les teves preferides.'
          );
        },
        error: (error) => {
          this.busy = false;
          this.notice.fail(this.sharedService.errorMessage(error));
        },
      });
  }
}
