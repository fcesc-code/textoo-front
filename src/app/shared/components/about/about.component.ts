import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Tab } from '../tabs/tabs.component';

export type AboutPart = 'what' | 'mission' | 'method' | 'privacy';

const PARTS: { id: AboutPart; name: string; path: string; icon: string }[] = [
  { id: 'what', name: 'Què és textoo', path: '/about', icon: 'info' },
  {
    id: 'mission',
    name: 'La nostra missió',
    path: '/about/mission',
    icon: 'flag',
  },
  {
    id: 'method',
    name: 'Mètode didàctic',
    path: '/about/method',
    icon: 'school',
  },
  { id: 'privacy', name: 'Privadesa', path: '/about/privacy', icon: 'lock' },
];

/** What Textoo is, for whom, and what it keeps of each person. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-about',
  templateUrl: './about.component.html',
})
export class AboutComponent {
  readonly part: AboutPart;
  readonly tabs: Tab[];

  constructor(route: ActivatedRoute) {
    this.part = route.snapshot.data['part'] ?? 'what';
    this.tabs = PARTS.map((part) => ({ ...part, active: part.id === this.part }));
  }
}
