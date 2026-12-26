import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { AVATARS } from 'src/app/shared/constants/avatars';
import { SharedService } from 'src/app/shared/services/shared.service';
import { USER_ACTIONS } from '../../actions/user.actions';
import { UserModule } from '../../user.module';
import { RegisterComponent } from './register.component';

describe('user > components > RegisterComponent', () => {
  const SESSION = { userId: 'u', accessToken: 't' };
  const PASSWORD = ['Aa', 12, '!', 'a'.repeat(5)].join('');
  let auth: jasmine.SpyObj<AuthService>;
  let store: MockStore;
  let go: jasmine.Spy;
  const page = (user = {}, returnUrl?: string) => {
    auth = jasmine.createSpyObj('AuthService', ['login', 'setUser']);
    auth.login.and.returnValue(of(SESSION));
    const query = convertToParamMap(returnUrl ? { returnUrl } : {});
    TestBed.configureTestingModule({
      imports: [UserModule, RouterTestingModule, NoopAnimationsModule],
      providers: [
        { provide: AuthService, useValue: auth },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: query } },
        },
        provideMockStore({
          initialState: {
            user: { user: {}, loading: false, loaded: true, ...user },
          },
        }),
      ],
    });
    store = TestBed.inject(MockStore);
    spyOn(store, 'dispatch');
    const router = TestBed.inject(Router);
    go = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    const fixture = TestBed.createComponent(RegisterComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const fill = () => {
      component.alias.setValue('berta');
      component.email.setValue('berta@example.test');
      component.password.setValue(PASSWORD);
      component.passwordConfirmation.setValue(PASSWORD);
      fixture.detectChanges();
    };
    const element = fixture.nativeElement as HTMLElement;
    return { component, element, fill };
  };

  it('should have an avatar from the beginning', () => {
    const { component, element, fill } = page();
    expect(element.querySelectorAll('input[type=radio]').length).toBe(
      AVATARS.length
    );
    fill();
    expect(component.registerForm.valid).toBeTrue();
  });

  it('should create the account only once and come in', async () => {
    const { component, element, fill } = page({}, '/classes?code=ABC234');
    fill();
    element.querySelector<HTMLElement>('button[type=submit]')!.click();
    await component.register();
    await new Promise((done) => setTimeout(done));
    expect(store.dispatch).toHaveBeenCalledTimes(1);
    const action: any = (store.dispatch as jasmine.Spy).calls.first().args[0];
    expect(action.type).toBe(USER_ACTIONS.create.type);
    expect(action.user).toEqual(
      jasmine.objectContaining({ alias: 'berta', password: PASSWORD })
    );
    expect(auth.setUser).toHaveBeenCalledOnceWith(SESSION);
    expect(go).toHaveBeenCalledOnceWith('/classes?code=ABC234');
  });

  it('should not send a weak password', async () => {
    const { component, element, fill } = page();
    fill();
    component.password.setValue('aaaaaaaaaaaa');
    await component.register();
    expect(store.dispatch).not.toHaveBeenCalled();
    expect(element.textContent).toContain('2 xifres');
  });

  it('should say why there is no account', async () => {
    const error = { status: 400, message: 'some error' };
    const { component, fill } = page({ loaded: false, error });
    const toast = spyOn(TestBed.inject(SharedService), 'managementToast');
    fill();
    await component.register();
    expect(toast).toHaveBeenCalledOnceWith('registerFeedback', false, error);
    expect(auth.login).not.toHaveBeenCalled();
    expect(component.busy).toBeFalse();
  });

  it('should ask to log in when it could not come in', async () => {
    const { component, fill } = page();
    auth.login.and.returnValue(throwError(() => new Error('no')));
    const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo();
    fill();
    await component.register();
    expect(navigate.calls.first().args[0]).toEqual(['/login']);
  });
});
