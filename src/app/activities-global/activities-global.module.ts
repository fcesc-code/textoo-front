import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
/* Services */
import { ActivitiesGlobalService } from './services/activities-global.service';
import { UserService } from '../user/services/user.service';
/* Modules */
import { SharedModule } from '../shared/shared.module';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
/* Pipes */
import { GetLanguagePipe } from './pipes/get-language-name.pipe';
/* Material */
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
/* Components */
import { ActivityFiltersComponent } from './components/filters/activity-filters.component';
import { ActivityTagsComponent } from './components/filters/activity-tags.component';
import { MosaicComponent } from './components/mosaic/mosaic.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';

@NgModule({
  declarations: [
    ActivityFiltersComponent,
    ActivityTagsComponent,
    GetLanguagePipe,
    MosaicComponent,
    DashboardComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    SharedModule,
  ],
  providers: [ActivitiesGlobalService, UserService],
  exports: [ActivityFiltersComponent, ActivityTagsComponent, GetLanguagePipe],
})
export class ActivitiesGlobalModule {}
