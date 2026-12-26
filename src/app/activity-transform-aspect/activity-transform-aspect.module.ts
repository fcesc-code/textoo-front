import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from '../shared/shared.module';
import { ActivitiesSharedModule } from '../activities-shared/activities-shared.module';
import { ActivityTransformAspectRoutingModule } from './activity-transform-aspect-routing.module';
import { EditTransformAspectComponent } from './components/edit-transform-aspect/edit-transform-aspect.component';
import { PlayTransformAspectComponent } from './components/play-transform-aspect/play-transform-aspect.component';

@NgModule({
  declarations: [EditTransformAspectComponent, PlayTransformAspectComponent],
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    SharedModule,
    ActivitiesSharedModule,
    ActivityTransformAspectRoutingModule,
  ],
  exports: [PlayTransformAspectComponent],
})
export class ActivityTransformAspectModule {}
