import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { AuthService } from 'src/app/auth/services/auth.service';
import { UserModule } from '../../user.module';
import { ChangePasswordComponent } from './change-password.component';

describe('user > components > ChangePasswordComponent', () => {
  let component: ChangePasswordComponent;
  let fixture: ComponentFixture<ChangePasswordComponent>;
  let http: HttpTestingController;
  let authService: AuthService;

  const NEW = 'Aa12!' + 'a'.repeat(5);
  const page = () => fixture.nativeElement.textContent;
  const send = (current: string, password: string, confirmation = password) => {
    component.passwordForm.setValue({
      currentPassword: current,
      password,
      confirmation,
    });
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
  };
  const request = () =>
    http.expectOne(
      ({ method, url }) => method === 'PUT' && url.endsWith('/auth/password')
    );

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserModule, HttpClientTestingModule],
      providers: [provideMockStore({})],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    authService.setUser({ userId: '1', accessToken: 'before' });
    fixture = TestBed.createComponent(ChangePasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    authService.removeUser();
    http.verify();
  });

  it('should change the password and keep the new session', () => {
    send('my old one', NEW);
    // Clicking twice sends it once.
    fixture.nativeElement.querySelector('form').requestSubmit();
    const sent = request();
    expect(sent.request.body).toEqual({
      currentPassword: 'my old one',
      password: NEW,
    });
    sent.flush({ userId: '1', accessToken: 'after' });
    fixture.detectChanges();
    expect(authService.getToken()).toBe('after');
    expect(page()).toContain('Contrasenya canviada');
    expect(component.password.value).toBeFalsy();
    // The empty form is not a mistake.
    expect(fixture.nativeElement.querySelector('mat-error')).toBeNull();
  });

  it('should say that the current password is wrong', () => {
    send('wrong', NEW);
    request().flush(
      { message: 'The current password is not correct' },
      { status: 403, statusText: 'Forbidden' }
    );
    fixture.detectChanges();
    expect(page()).toContain('La contrasenya actual no és correcta');
    expect(authService.getToken()).toBe('before');
    expect(component.password.value).toBe(NEW);
    expect(component.saving).toBeFalse();
  });

  it('should not send what is not right', () => {
    send('', NEW);
    expect(page()).toContain('Escriu la contrasenya que fas servir ara');
    send('my old one', 'short');
    expect(page()).toContain('Hi falta alguna cosa');
    send('my old one', NEW, 'my new two');
    expect(page()).toContain('han de ser iguals');
  });
});
