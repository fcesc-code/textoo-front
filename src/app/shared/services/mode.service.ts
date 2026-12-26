import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Mode, modeOf } from '../constants/menu';
import { LocalStorageService } from './local-storage.service';

const KEY = 'mode';

/** If we are learning or teaching. Each page says it, and it is remembered. */
@Injectable({ providedIn: 'root' })
export class ModeService {
  mode: Mode;

  constructor(router: Router, private storage: LocalStorageService) {
    this.mode = storage.get(KEY) === 'teach' ? 'teach' : 'learn';
    router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.arrive(event.urlAfterRedirects);
    });
  }

  /** The pages of both keep the one that there was. */
  private arrive(url: string): void {
    const mode = modeOf(url);
    if (!mode || mode === this.mode) return;
    this.mode = mode;
    this.storage.set(KEY, mode);
  }
}
