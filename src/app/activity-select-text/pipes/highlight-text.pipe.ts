import { Pipe, PipeTransform } from '@angular/core';
import { TextSelection } from '../models/ActivitySelectText.dto';
import { PREFIX, SUFIX } from './highlight-text.marks';

/** The text is plain: its signs are shown as they are, they are not HTML. */
const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

@Pipe({
  standalone: false,
  name: 'highlightText',
})
export class HighlightTextPipe implements PipeTransform {
  transform(text: string, selections: TextSelection[]): string {
    let pointer = 0;
    let result = '';
    for (const { start, end } of selections) {
      const before = escape(text.slice(pointer, start));
      const selected = escape(text.slice(start, end + 1));
      result += `${before}${PREFIX}${selected}${SUFIX}`;
      pointer = end + 1;
    }
    return result + escape(text.slice(pointer));
  }
}
