import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { ModeService } from './mode.service';

describe('shared > services > ModeService', () => {
  const start = () => {
    const events = new Subject<unknown>();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { events } }],
    });
    const service = TestBed.inject(ModeService);
    const go = (url: string) => events.next(new NavigationEnd(1, url, url));
    return { service, go };
  };
  beforeEach(() => localStorage.removeItem('mode'));
  afterEach(() => localStorage.removeItem('mode'));

  it('should follow the pages, and remember it in those of both', () => {
    const { service, go } = start();
    expect(service.mode).toBe('learn');
    go('/games/dashboard');
    expect(service.mode).toBe('teach');
    go('/user/profile');
    expect(service.mode).toBe('teach');
    expect(start().service.mode).toBe('teach');
    go('/home');
    expect(start().service.mode).toBe('learn');
  });
});
