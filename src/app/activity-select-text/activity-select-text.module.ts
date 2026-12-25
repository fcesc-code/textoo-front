import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
/* Services */
import { ActivitiesSharedService } from 'src/app/activities-shared/services/activities-shared.service';
import { UserService } from '../user/services/user.service';
/* Modules */
import { SharedModule } from '../shared/shared.module';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivitiesSharedModule } from '../activities-shared/activities-shared.module';
import { ActivitySelectTextRoutingModule } from './activity-select-text-routing.module';
/* Pipes */
import { ImproveBreaklinesPipe } from './pipes/improve-breaklines.pipe';
import { HighlightTextPipe } from './pipes/highlight-text.pipe';
/* Material */
import { MatIconModule } from '@angular/material/icon';
/* Quill */
import { QuillModule } from 'ngx-quill';
/* Components */
import { EditSelectTextComponent } from './components/edit-select-text/edit-select-text.component';
import { FragmentEditorComponent } from './components/edit-select-text/fragment-editor.component';
import { PlaySelectTextComponent } from './components/play-select-text/play-select-text.component';
import { SanitizePipe } from './pipes/sanitize.pipe';

@NgModule({
  declarations: [
    EditSelectTextComponent,
    FragmentEditorComponent,
    HighlightTextPipe,
    ImproveBreaklinesPipe,
    PlaySelectTextComponent,
    SanitizePipe,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    ActivitySelectTextRoutingModule,
    MatIconModule,
    SharedModule,
    ActivitiesSharedModule,
    QuillModule.forRoot(),
  ],
  providers: [ActivitiesSharedService, UserService],
  exports: [
    PlaySelectTextComponent,
    HighlightTextPipe,
    SanitizePipe,
    ImproveBreaklinesPipe,
  ],
})
export class ActivitySelectTextModule {}
