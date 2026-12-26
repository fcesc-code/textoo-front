import { Pipe, PipeTransform } from '@angular/core';
import { TextSelection } from '../models/ActivitySelectText.dto';
import { escapeHtml } from 'src/app/shared/utils/escape-html';
import { PREFIX, SUFIX } from './highlight-text.marks';

@Pipe({
  standalone: false,
  name: 'highlightText',
})
export class HighlightTextPipe implements PipeTransform {
  transform(text: string, selections: TextSelection[]): string {
    let pointer = 0;
    let result = '';
    for (const { start, end } of selections) {
      const before = escapeHtml(text.slice(pointer, start));
      const selected = escapeHtml(text.slice(start, end + 1));
      result += `${before}${PREFIX}${selected}${SUFIX}`;
      pointer = end + 1;
    }
    return result + escapeHtml(text.slice(pointer));
  }
}
