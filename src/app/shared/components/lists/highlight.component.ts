import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { highlight, Part } from '../../utils/highlight';

/** A text with the words of the search in yellow. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-highlight',
  template: `@for (part of parts; track $index) {@if (part.found) {<mark class="rounded-sm bg-yellow-300 text-black">{{ part.text }}</mark>} @else {<span>{{ part.text }}</span>}}`,
})
export class HighlightComponent {
  @Input({ required: true }) text: string | undefined = '';
  @Input() words: string[] = [];

  get parts(): Part[] {
    return highlight(this.text ?? '', this.words);
  }
}
