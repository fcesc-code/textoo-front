import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { NavigationError, NavigationStart, Router } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { UpdateService } from './update.service';

describe('shared > services > updateService', () => {
  const TITLE = 'test';
  const URL = '/user/register';
  let events: Subject<any>;
  let versionUpdates: Subject<any>;
  let unrecoverable: Subject<any>;
  let checkForUpdate: jasmine.Spy;
  let assign: jasmine.Spy;

  const missing = (message: string) =>
    events.next(new NavigationError(2, URL, new TypeError(message)));

  beforeEach(() => {
    sessionStorage.clear();
    events = new Subject();
    versionUpdates = new Subject();
    unrecoverable = new Subject();
    checkForUpdate = jasmine.createSpy('checkForUpdate').and.resolveTo(true);
    assign = jasmine.createSpy('assign');
    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: { events, url: '/home' } },
        {
          provide: SwUpdate,
          useValue: {
            isEnabled: true,
            versionUpdates,
            unrecoverable,
            checkForUpdate,
          },
        },
        { provide: DOCUMENT, useValue: { location: { assign } } },
      ],
    });
    TestBed.runInInjectionContext(() => new UpdateService().start());
  });

  afterEach(() => sessionStorage.clear());

  [
    'Failed to fetch dynamically imported module: https://x.test/chunk-a.js',
    'error loading dynamically imported module: https://x.test/chunk-a.js',
    'Importing a module script failed.',
  ].forEach((message, i) =>
    it(`${TITLE} ${i + 1} > should open the page again if a file is missing`, async () => {
      missing(message);
      await Promise.resolve();
      await Promise.resolve();
      expect(checkForUpdate).toHaveBeenCalled();
      expect(assign).toHaveBeenCalledOnceWith(URL);
    })
  );

  it(`${TITLE} 4 > should not reload again and again`, async () => {
    for (let i = 0; i < 3; i++) {
      missing('error loading dynamically imported module');
      await Promise.resolve();
      await Promise.resolve();
    }
    expect(assign).toHaveBeenCalledTimes(1);
  });

  it(`${TITLE} 5 > should reload even if the update fails`, async () => {
    checkForUpdate.and.rejectWith(new Error('offline'));
    missing('error loading dynamically imported module');
    await new Promise((resolve) => setTimeout(resolve));
    expect(assign).toHaveBeenCalledOnceWith(URL);
  });

  it(`${TITLE} 6 > should ignore any other error`, async () => {
    missing('Something else');
    await new Promise((resolve) => setTimeout(resolve));
    expect(assign).not.toHaveBeenCalled();
  });

  it(`${TITLE} 7 > should change the version when going to another page`, () => {
    events.next(new NavigationStart(2, URL));
    versionUpdates.next({ type: 'VERSION_DETECTED' });
    events.next(new NavigationStart(3, URL));
    expect(assign).not.toHaveBeenCalled();

    versionUpdates.next({ type: 'VERSION_READY' });
    expect(assign).not.toHaveBeenCalled();
    events.next(new NavigationStart(4, URL));
    expect(assign).toHaveBeenCalledOnceWith(URL);
  });

  it(`${TITLE} 8 > should reload if the version can not work any more`, () => {
    unrecoverable.next({ type: 'UNRECOVERABLE_STATE', reason: 'test' });
    expect(assign).toHaveBeenCalledOnceWith('/home');
  });
});
