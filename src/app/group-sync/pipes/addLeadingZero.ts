import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  standalone: false,
  name: 'addLeadingZero',
})
export class AddLeadingZeroPipe implements PipeTransform {
  transform(value: number): string {
    return value < 1 ? '00' : value < 10 ? `0${value}` : String(value);
  }
}
