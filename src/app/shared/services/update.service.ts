import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { NavigationError, NavigationStart, Router } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';

const LAST_RELOAD = 'lastReload';
const MIN_TIME_BETWEEN_RELOADS = 10_000;

/* Chrome, Firefox and Safari use different words. */
export const MISSING_FILE =
  /dynamically imported module|importing a module script failed/i;

/**
 * Changes to the new version of the application after a deployment, when the
 * files of the old one are not on the server any more.
 */
@Injectable({
  providedIn: 'root',
})
export class UpdateService {
  private router = inject(Router);
  private updates = inject(SwUpdate);
  private document = inject(DOCUMENT);
  private newVersion = false;

  start(): void {
    this.updates.versionUpdates.subscribe(({ type }) => {
      if (type === 'VERSION_READY') this.newVersion = true;
    });
    this.updates.unrecoverable.subscribe(() => this.reload(this.router.url));
    this.router.events.subscribe((event) => {
      // Going to another page is the moment when nothing is lost.
      if (event instanceof NavigationStart && this.newVersion && event.id > 1) {
        this.reload(event.url);
      }
      if (
        event instanceof NavigationError &&
        MISSING_FILE.test(String(event.error?.message))
      ) {
        this.updateAndReload(event.url);
      }
    });
  }

  private async updateAndReload(url: string): Promise<void> {
    try {
      if (this.updates.isEnabled) await this.updates.checkForUpdate();
    } catch {
      // Without the service worker, the server has the last version.
    }
    this.reload(url);
  }

  private reload(url: string): void {
    const last = Number(sessionStorage.getItem(LAST_RELOAD));
    // If it fails again it is not because of the version.
    if (Date.now() - last < MIN_TIME_BETWEEN_RELOADS) return;
    sessionStorage.setItem(LAST_RELOAD, String(Date.now()));
    this.document.location.assign(url);
  }
}
