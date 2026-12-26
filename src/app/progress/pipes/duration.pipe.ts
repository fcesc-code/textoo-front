import { Pipe, PipeTransform } from '@angular/core';

/** Seconds as "1 h 5 min", "3 min" or "20 s". */
@Pipe({ standalone: false, name: 'duration' })
export class DurationPipe implements PipeTransform {
  transform(seconds: number): string {
    if (seconds < 60) return `${Math.round(seconds)} s`;
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min`;
    const rest = minutes % 60;
    return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
  }
}
