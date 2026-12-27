import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import {
  EDITABLE_TYPES,
  ListedActivity,
} from 'src/app/activities-shared/models/Activity.dto';
import { ActivityState } from 'src/app/shared/constants/tags';
import {
  ACTIVITY_ORDERS,
  activityTexts,
  OWN_FACETS,
  PUBLIC_FACETS,
  stateOf,
} from './activity-facets';

/** The same list to play the activities, to change the own ones and to pick one. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-activity-list',
  templateUrl: './activity-list.component.html',
})
export class ActivityListComponent {
  @Input({ required: true }) activities: ListedActivity[] = [];
  @Input() mode: 'play' | 'own' | 'pick' = 'play';
  @Input() remember = false;
  @Output() removed = new EventEmitter<ListedActivity>();
  @Output() published = new EventEmitter<ListedActivity>();
  @Output() picked = new EventEmitter<ListedActivity>();
  readonly texts = activityTexts;
  readonly orders = ACTIVITY_ORDERS;
  readonly nouns: [string, string] = ['activitat', 'activitats'];

  get facets() {
    return this.mode === 'own' ? OWN_FACETS : PUBLIC_FACETS;
  }

  stateOf(activity: ListedActivity): ActivityState {
    return stateOf(activity);
  }

  canEdit({ type }: ListedActivity): boolean {
    return EDITABLE_TYPES.includes(type);
  }

  address({ type, _id }: ListedActivity, screen: 'play' | 'edit'): string {
    return `/activity/${type}/${screen}/${_id}`;
  }
}
