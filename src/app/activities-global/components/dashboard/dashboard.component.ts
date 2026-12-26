import { ChangeDetectionStrategy, Component, OnDestroy, OnInit } from '@angular/core';
import { filter, Subscription, switchMap } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ActivitiesGlobalService } from '../../services/activities-global.service';
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import { NoticeService } from 'src/app/shared/services/notice.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.sass'],
})
export class DashboardComponent implements OnDestroy, OnInit {
  /** Null until they arrive. */
  activities: ListedActivity[] | null = null;
  loadError = '';
  deleteError = '';
  subscription$?: Subscription;
  constructor(
    private activitiesGlobalService: ActivitiesGlobalService,
    private authService: AuthService,
    private sharedService: SharedService,
    private activitiesSharedService: ActivitiesSharedService,
    private confirmService: ConfirmService,
    private notice: NoticeService
  ) {}

  ngOnInit(): void {
    this.loadActivities();
  }

  loadActivities(): void {
    const { userId } = this.authService.getUser();
    if (userId) {
      this.subscription$ = this.activitiesGlobalService
        .getAllActivitiesByUserId(userId)
        .subscribe({
          next: (data): void => {
            this.activities = data;
          },
          error: (error): void => {
            this.sharedService.errorLog(error);
            this.loadError = this.sharedService.errorMessage(error);
          },
        });
    }
  }

  removeActivity({ _id, type, title }: ListedActivity): void {
    this.deleteError = '';
    this.confirmService
      .ask({
        title: `Vols esborrar «${title}»?`,
        text: 'No es pot desfer. Les partides que la facin servir ja no la podran obrir.',
        yes: 'Esborrar',
        no: 'Cancel·lar',
      })
      .pipe(
        filter((sure) => sure),
        switchMap(() => this.activitiesSharedService.deleteActivity(type, _id))
      )
      .subscribe({
        next: () => {
          this.activities = this.activities!.filter(
            (activity) => activity._id !== _id
          );
          this.notice.say(`S'ha esborrat «${title}».`);
        },
        error: (error) => {
          this.deleteError = `No s'ha esborrat «${title}». ${this.sharedService.errorMessage(error)}`;
        },
      });
  }

  /** Only the archived ones. */
  publish(activity: ListedActivity): void {
    this.activitiesGlobalService.publish(activity._id).subscribe({
      next: () => {
        activity.archived = false;
        activity.lastUse = new Date().toISOString();
        this.notice.say(`«${activity.title}» torna a estar publicada.`);
      },
      error: (error) =>
        this.notice.fail(this.sharedService.errorMessage(error)),
    });
  }

  ngOnDestroy(): void {
    if (this.subscription$) this.subscription$.unsubscribe();
  }
}
