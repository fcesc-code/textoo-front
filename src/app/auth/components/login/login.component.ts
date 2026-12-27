import { ChangeDetectionStrategy, Component, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthLogin, AuthToken } from '../../models/Auth.dto';
import { AUTH_ACTIONS } from '../../actions/auth.actions';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/app.reducer';
import { HeaderMenusService } from 'src/app/shared/services/header-menus.service';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { NoticeService } from 'src/app/shared/services/notice.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.sass'],
})
export class LoginComponent implements OnDestroy {
  loginUser: AuthLogin;

  email: FormControl;
  password: FormControl;
  loginForm: FormGroup;

  subscription?: Subscription;

  hide: boolean;
  /** Maybe there is no account yet. */
  failed = false;

  /** The page that asked for a session, to go back to it. */
  returnUrl: string | null;

  constructor(
    private formBuilder: FormBuilder,
    private sharedService: SharedService,
    private notice: NoticeService,
    private headerMenusService: HeaderMenusService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private store: Store<AppState>
  ) {
    this.loginUser = new AuthLogin('', '');

    this.email = new FormControl(this.loginUser.email, [
      Validators.required,
      Validators.email,
    ]);
    this.password = new FormControl(this.loginUser.password, [
      Validators.required,
      Validators.minLength(8),
      Validators.maxLength(24),
    ]);

    this.loginForm = this.formBuilder.group({
      email: this.email,
      password: this.password,
    });

    this.hide = true;
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  login(): void {
    this.hide = true;
    this.loginUser = new AuthLogin(this.email.value, this.password.value);

    this.subscription?.unsubscribe();
    this.subscription = this.store
      .select('auth')
      .pipe(debounceTime(333))
      .subscribe({
        next: async ({ auth, loaded, error }): Promise<void> => {
          if (loaded) {
            const { userId, accessToken } = auth;
            this.authService.setUser({
              userId: userId,
              accessToken: accessToken,
            } as AuthToken);
            this.headerMenusService.authorize();
            this.notice.say('Hola de nou!');
            this.router.navigateByUrl(this.returnUrl || 'home');
          }
          if (error) {
            this.failed = error.status === 401;
            this.headerMenusService.unauthorize();
            this.sharedService.errorLog(error);
            this.notice.fail(this.sharedService.errorMessage(error));
          }
        },
      });

    if (this.loginForm.valid) {
      this.store.dispatch(AUTH_ACTIONS.login({ auth: this.loginUser }));
    }
  }

  toggleHide(): void {
    this.hide = !this.hide;
  }
}
