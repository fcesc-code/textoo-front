import { fakeAsync, tick } from '@angular/core/testing';
import { LogoutComponent } from './logout.component';

describe('shared > components > LogoutComponent', () => {
  it('should go to the home page after five seconds', fakeAsync(() => {
    const router = jasmine.createSpyObj('Router', ['navigateByUrl']);
    new LogoutComponent(router);
    tick(4999);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    tick(1);
    expect(router.navigateByUrl).toHaveBeenCalledOnceWith('home');
  }));
});
