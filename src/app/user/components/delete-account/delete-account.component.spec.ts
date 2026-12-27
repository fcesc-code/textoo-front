import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { AUTH_ACTIONS } from 'src/app/auth/actions/auth.actions';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { UserModule } from '../../user.module';
import { DeleteAccountComponent } from './delete-account.component';

describe('user > components > DeleteAccountComponent', () => {
  let component: DeleteAccountComponent;
  let fixture: ComponentFixture<DeleteAccountComponent>;
  let http: HttpTestingController;
  let authService: AuthService;
  let ask: jasmine.Spy;
  let navigate: jasmine.Spy;

  const page = () => fixture.nativeElement.textContent;
  const send = (password: string) => {
    component.currentPassword.setValue(password);
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
  };
  const request = () =>
    http.expectOne(
      ({ method, url }) => method === 'POST' && url.endsWith('/account/delete')
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserModule, HttpClientTestingModule],
      providers: [provideMockStore({})],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    authService.setUser({ userId: '1', accessToken: 'token' });
    ask = spyOn(TestBed.inject(ConfirmService), 'ask').and.returnValue(
      of(true)
    );
    navigate = spyOn(TestBed.inject(Router), 'navigateByUrl');
    fixture = TestBed.createComponent(DeleteAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    authService.removeUser();
    http.verify();
  });

  it('should delete the account and close the session', () => {
    const dispatch = spyOn(TestBed.inject(MockStore), 'dispatch');
    send('my password');
    // Clicking twice sends it once.
    component.deleteAccount();
    const sent = request();
    expect(sent.request.body).toEqual({ currentPassword: 'my password' });
    expect(authService.getToken()).toBe('token');
    sent.flush({});
    expect(ask).toHaveBeenCalledTimes(1);
    expect(authService.getToken()).toBe('');
    expect(dispatch).toHaveBeenCalledWith(AUTH_ACTIONS.logout());
    expect(navigate).toHaveBeenCalledOnceWith('/logout', {
      state: { accountDeleted: true },
    });
  });

  it('should do nothing when the answer is no', () => {
    ask.and.returnValue(of(false));
    send('my password');
    expect(component.busy).toBeFalse();
    expect(authService.getToken()).toBe('token');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should ask for the password first', () => {
    send('');
    expect(ask).not.toHaveBeenCalled();
    expect(page()).toContain('Escriu la teva contrasenya');
  });

  it('should keep the session when the password is wrong', () => {
    send('wrong');
    request().flush(
      { message: 'The current password is not correct' },
      { status: 403, statusText: 'Forbidden' }
    );
    fixture.detectChanges();
    expect(page()).toContain('La contrasenya actual no és correcta');
    expect(component.busy).toBeFalse();
    expect(authService.getToken()).toBe('token');
    expect(navigate).not.toHaveBeenCalled();
  });
});
