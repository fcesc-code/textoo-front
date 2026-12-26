import { HttpErrorResponse } from '@angular/common/http';
import { SiteErrorHandler } from './site-error-handler';

describe('shared > services > siteErrorHandler', () => {
  let handler: SiteErrorHandler;
  let request: jasmine.Spy;

  beforeEach(() => {
    request = spyOn(window, 'fetch').and.resolveTo(new Response());
    handler = new SiteErrorHandler();
  });

  it('should send what fails, only once', () => {
    const error = new TypeError('x'.repeat(400));
    handler.send(error);
    handler.send(error);
    expect(request).toHaveBeenCalledTimes(1);
    const [url, { body }] = request.calls.mostRecent().args;
    expect(url).toMatch(/\/site-errors$/);
    const sent = JSON.parse(body);
    expect(sent.message.length).toBe(300);
    expect(sent.stack).toContain('TypeError');
    expect(sent.page).toBe(location.pathname);
  });

  it('should not send too many', () => {
    for (let i = 0; i < 10; i++) handler.send(`error ${i}`);
    expect(request).toHaveBeenCalledTimes(5);
  });

  it('should not send what is known', () => {
    handler.send(new HttpErrorResponse({ status: 500 }));
    handler.send(new Error('error loading dynamically imported module: /a.js'));
    handler.send('');
    expect(request).not.toHaveBeenCalled();
  });

  it('should only write it while developing', () => {
    const log = spyOn(console, 'error');
    handler.handleError(new Error('broken'));
    expect(log).toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
  });
});
