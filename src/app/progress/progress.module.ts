import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { AnswersBarComponent } from './components/charts/answers-bar.component';
import { MeterComponent } from './components/charts/meter.component';
import { StatTileComponent } from './components/charts/stat-tile.component';
import { TypeTotalsComponent } from './components/charts/type-totals.component';
import { WeekChartComponent } from './components/charts/week-chart.component';
import { MyProgressComponent } from './components/my-progress/my-progress.component';
import { DurationPipe } from './pipes/duration.pipe';
import { ProgressRoutingModule } from './progress-routing.module';

@NgModule({
  declarations: [
    AnswersBarComponent,
    DurationPipe,
    MeterComponent,
    MyProgressComponent,
    StatTileComponent,
    TypeTotalsComponent,
    WeekChartComponent,
  ],
  imports: [CommonModule, RouterModule, SharedModule, ProgressRoutingModule],
})
export class ProgressModule {}
