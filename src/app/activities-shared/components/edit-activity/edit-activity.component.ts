import {
  ChangeDetectionStrategy,
  Component,
  Input,
  ViewChild,
} from '@angular/core';
import { EditCommonComponent } from '../edit-common/edit-common.component';
import { EditFontComponent } from '../font-editor/edit-font.component';
import type { ActivityEditor } from './activity-editor';

/** The page of any editor. What is of one type goes inside. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-activity',
  templateUrl: './edit-activity.component.html',
})
export class EditActivityComponent {
  @ViewChild(EditCommonComponent) commonEditor?: EditCommonComponent;
  @ViewChild(EditFontComponent) fontEditor?: EditFontComponent;
  @Input({ required: true }) editor!: ActivityEditor;
}
