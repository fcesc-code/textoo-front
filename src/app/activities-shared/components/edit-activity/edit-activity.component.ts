import {
  ChangeDetectionStrategy,
  Component,
  Input,
  ViewChild,
} from '@angular/core';
import { EditCommonComponent } from '../edit-common/edit-common.component';
import { EditFontComponent } from '../font-editor/edit-font.component';
import { Visibility } from '../../models/Activity.dto';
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
  readonly visibilities = [
    {
      value: Visibility.PUBLIC,
      name: 'Tothom',
      help: "Surt a la pàgina d'inici, i qualsevol professor la pot fer servir.",
    },
    {
      value: Visibility.CLASSES,
      name: 'Només les meves classes',
      help: 'La veuen els alumnes de les classes on la posis i qui jugui a les teves partides.',
    },
  ];
  @Input({ required: true }) editor!: ActivityEditor;
}
