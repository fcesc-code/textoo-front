import { ChangeDetectionStrategy, Component } from '@angular/core';

/** What Textoo keeps of each person. To change with what the API keeps. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-privacy',
  templateUrl: './privacy.component.html',
})
export class PrivacyComponent {}
