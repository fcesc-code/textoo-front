import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import DOMPurify from 'dompurify';

/** Shows a text written by somebody else without anything that can run. */
@Pipe({ standalone: false, name: 'sanitize' })
export class SanitizePipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}

  transform(input: string): SafeHtml {
    // Angular would also remove the lists of the questions.
    return this.sanitizer.bypassSecurityTrustHtml(
      DOMPurify.sanitize(input, { USE_PROFILES: { html: true } })
    );
  }
}
