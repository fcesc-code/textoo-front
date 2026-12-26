import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
/* Services */
import { ActivitiesSharedService } from './services/activities-shared.service';
import { UserService } from '../user/services/user.service';
/* Modules */
import { SharedModule } from '../shared/shared.module';
import { ProgressChartsModule } from '../progress/progress-charts.module';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
/* Material */
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
/* Quill */
import { QuillModule } from 'ngx-quill';
/* Components */
import { EditFontComponent } from './components/font-editor/edit-font.component';
import { KeywordsEditorComponent } from './components/keywords-editor/keywords-editor.component';
import { EditorComponent } from './components/text-editor/editor.component';
import { EditCommonComponent } from './components/edit-common/edit-common.component';
import { EditActivityComponent } from './components/edit-activity/edit-activity.component';
import { ActivityResultsComponent } from './components/results/activity-results.component';
import { ActivityReviewComponent } from './components/review/activity-review.component';
import { SaveResultComponent } from './components/save-result/save-result.component';

@NgModule({
  declarations: [
    EditFontComponent,
    EditorComponent,
    KeywordsEditorComponent,
    EditCommonComponent,
    ActivityResultsComponent,
    ActivityReviewComponent,
    EditActivityComponent,
    SaveResultComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    SharedModule,
    ProgressChartsModule,
    QuillModule.forRoot(),
  ],
  providers: [ActivitiesSharedService, UserService],
  exports: [
    EditFontComponent,
    EditorComponent,
    KeywordsEditorComponent,
    EditCommonComponent,
    ActivityResultsComponent,
    ActivityReviewComponent,
    EditActivityComponent,
    SaveResultComponent,
  ],
})
export class ActivitiesSharedModule {}
