import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ActivitiesGlobalModule } from '../activities-global/activities-global.module';
import { SharedModule } from '../shared/shared.module';
import { MyProgressComponent } from './components/my-progress/my-progress.component';
import { ProgressChartsModule } from './progress-charts.module';
import { ProgressRoutingModule } from './progress-routing.module';

@NgModule({
  declarations: [MyProgressComponent],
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
