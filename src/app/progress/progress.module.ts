import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ActivitiesGlobalModule } from '../activities-global/activities-global.module';
import { SharedModule } from '../shared/shared.module';
import { MyProgressComponent } from './components/my-progress/my-progress.component';
import { PeriodComponent } from './components/period/period.component';
import { StudentsActivityComponent } from './components/students-activity/students-activity.component';
import { StudentsResultsComponent } from './components/students-results/students-results.component';
import { ProgressChartsModule } from './progress-charts.module';
import { ProgressRoutingModule } from './progress-routing.module';

@NgModule({
  declarations: [
    MyProgressComponent,
    PeriodComponent,
    StudentsActivityComponent,
    StudentsResultsComponent,
  ],
  imports: [
    CommonModule,
    RouterModule,
    SharedModule,
    ActivitiesGlobalModule,
    ProgressChartsModule,
    ProgressRoutingModule,
  ],
})
export class ProgressModule {}
