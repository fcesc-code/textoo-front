import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { ListedActivity } from 'src/app/activities-shared/models/Activity.dto';
import {
  ACTIVITY_ORDERS,
  activityTexts,
  PUBLIC_FACETS,
} from 'src/app/activities-global/components/list/activity-facets';
import { ActivitiesGlobalService } from 'src/app/activities-global/services/activities-global.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';

/** To choose the activities of a class among all of them. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-class-activities',
  templateUrl: './class-activities.component.html',
})
export class ClassActivitiesComponent implements OnInit {
  @Input() chosen: string[] = [];
  @Input() saving = false;
  @Input() error = '';
  @Output() chosenChange = new EventEmitter<string[]>();
  @Output() closed = new EventEmitter<void>();
  readonly texts = activityTexts;
  readonly facets = PUBLIC_FACETS;
  orders = ACTIVITY_ORDERS;
  selected = new Set<string>();
  activities: ListedActivity[] = [];
  me = '';
  loadError = '';

  constructor(
    private activitiesService: ActivitiesGlobalService,
    private authService: AuthService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.selected = new Set(this.chosen);
    this.me = this.authService.getUser().userId ?? '';
    // First those that are already in the class, and then the own ones.
    const rank = ({ _id, author }: ListedActivity) =>
      this.chosen.includes(_id) ? 0 : author === this.me ? 1 : 2;
    this.orders = [
      {
        id: 'own',
        name: 'Primer les triades i les teves',
        compare: (a, b) =>
          rank(a) - rank(b) || a.title.localeCompare(b.title, 'ca'),
      },
      ...ACTIVITY_ORDERS,
    ];
    this.activitiesService.getActivitiesToTeach(this.me).subscribe({
      next: (activities) => (this.activities = activities),
      error: (error) =>
        (this.loadError = this.sharedService.errorMessage(error)),
    });
  }

  toggle(id: string): void {
    if (!this.selected.delete(id)) this.selected.add(id);
  }

  save(): void {
    this.chosenChange.emit([...this.selected]);
  }
}
