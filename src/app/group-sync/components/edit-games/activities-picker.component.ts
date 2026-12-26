import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { ActivitiesGlobalService } from 'src/app/activities-global/services/activities-global.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';

interface PickedActivity {
  id: string;
  title: string;
}

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activities-picker',
  templateUrl: './activities-picker.component.html',
  styleUrls: ['./activities-picker.component.sass'],
})
export class ActivitiesPickerComponent implements OnInit, OnDestroy {
  /** The id of the activity of the game, if there is one. */
  @Input() selectedActivity = '';
  @Output() pickedActivity = new EventEmitter<PickedActivity>();
  activities: ListedActivity[] = [];
  loadError = '';
  private subscription?: Subscription;

  constructor(
    private activitiesGlobalService: ActivitiesGlobalService,
    private authService: AuthService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.subscription = this.activitiesGlobalService
      .getActivitiesToTeach(this.authService.getUser().userId)
      .subscribe({
        next: (activities) => (this.activities = activities),
        error: (error) =>
          (this.loadError = this.sharedService.errorMessage(error)),
      });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  get selected(): ListedActivity | undefined {
    return this.activities.find(({ _id }) => _id === this.selectedActivity);
  }

  /** Without an activity, to choose another one. */
  pick(activity = { _id: '', title: '' }): void {
    this.pickedActivity.emit({ id: activity._id, title: activity.title });
  }
}
