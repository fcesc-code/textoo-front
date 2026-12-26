import { Pipe, PipeTransform } from '@angular/core';
import { TYPE_NAMES } from '../constants/activity-types';

@Pipe({ standalone: false, name: 'typeName' })
export class TypeNamePipe implements PipeTransform {
  transform(type: string): string {
    return TYPE_NAMES[type] ?? type;
  }
}
