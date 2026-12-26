import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
} from '@angular/core';
import { ActivityEditor } from 'src/app/activities-shared/components/edit-activity/activity-editor';
import { ActivitySelectTextConstructor } from '../../models/ActivitySelectText.dto';
import { ActivityType } from 'src/app/activities-shared/models/Activity.dto';
import { FragmentEditorComponent } from './fragment-editor.component';
import { Fragment, FragmentedText } from './fragments';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-select-text',
  templateUrl: './edit-select-text.component.html',
})
export class EditSelectTextComponent extends ActivityEditor<ActivitySelectTextConstructor> {
  @ViewChild(FragmentEditorComponent) textEditor?: FragmentEditorComponent;

  protected readonly type = ActivityType.SELECT_TEXT;
  marked: FragmentedText = { text: '', fragments: [] };
  markError = '';

  get count(): number {
    return this.marked.fragments.length;
  }

  protected openText({ text, positions }: ActivitySelectTextConstructor): void {
    this.marked = { text, fragments: positions || [] };
  }

  textLoaded(content: FragmentedText): void {
    this.marked = content;
    this.textOpened();
  }

  textResponse(content: FragmentedText): void {
    this.marked = content;
    this.markError = '';
    this.update();
  }

  mark(): void {
    this.markError = this.textEditor?.mark() || '';
  }

  removeMark(fragment: Fragment): void {
    this.textEditor?.removeMark(fragment);
  }

  words({ start, end }: Fragment): string {
    return this.marked.text.slice(start, end + 1);
  }

  protected textContent(): object {
    const { text, fragments } = this.marked;
    return {
      text,
      positions: fragments.map(({ start, end }, index) => ({
        start,
        end,
        index: index + 1,
      })),
    };
  }

  protected textProblem(): string {
    const { text, fragments } = this.marked;
    if (!text.trim()) return 'cal escriure el text base.';
    if (!fragments.length) return 'cal marcar almenys un fragment.';
    const short = fragments.find(({ start, end }) => start === end);
    return short
      ? `el fragment «${this.words(short)}» ha de tenir almenys dues lletres.`
      : '';
  }
}
