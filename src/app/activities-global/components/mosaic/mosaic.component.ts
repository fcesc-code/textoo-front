import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { SharedService } from 'src/app/shared/services/shared.service';
import { ActivitiesGlobalService } from '../../services/activities-global.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-mosaic',
  templateUrl: './mosaic.component.html',
  styleUrls: ['./mosaic.component.sass'],
})
export class MosaicComponent implements OnInit, OnDestroy {
  /** Null until they arrive. */
  activities: any[] | null = null;
  loadError = '';
  private subscription?: Subscription;

  constructor(
    private activitiesGlobalService: ActivitiesGlobalService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.subscription = this.activitiesGlobalService
      .getAllActivities()
      .subscribe({
        next: (activities) => (this.activities = activities),
        error: (error) =>
          (this.loadError = this.sharedService.errorMessage(error)),
      });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
