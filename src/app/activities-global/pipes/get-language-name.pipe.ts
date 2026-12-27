import { Pipe, PipeTransform } from '@angular/core';
import { tagName } from 'src/app/shared/constants/tags';

@Pipe({
  standalone: false,
  name: 'getLanguage',
})
export class GetLanguagePipe implements PipeTransform {
  transform(language: string): string {
    return tagName('language', language);
  }
}
