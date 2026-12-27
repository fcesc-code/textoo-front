import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { filter } from 'rxjs/operators';
import { SupportedLanguages } from 'src/app/activities-shared/models/Activity.dto';
import { AppState } from 'src/app/app.reducer';
import { AuthLogin } from 'src/app/auth/models/Auth.dto';
import { AuthService } from 'src/app/auth/services/auth.service';
import { AVATARS } from 'src/app/shared/constants/avatars';
import { HeaderMenusService } from 'src/app/shared/services/header-menus.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { UserRoles } from '../../../shared/interfaces/global.interfaces';
import { USER_ACTIONS } from '../../actions/user.actions';
import { NewUserDto } from '../../models/user.dto';
import { PasswordConfirmationValidator } from './../../validators/confirm-password.validator';
import { newPassword } from '../../validators/new-password.validator';
import { NoticeService } from 'src/app/shared/services/notice.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.sass'],
})
export class RegisterComponent {
  alias = new FormControl('', {
    nonNullable: true,
    validators: [
      Validators.required,
      Validators.minLength(5),
      Validators.maxLength(25),
    ],
  });
  /** One is already chosen, not to ask for more than what is needed. */
  avatar = new FormControl(
    AVATARS[Math.floor(Math.random() * AVATARS.length)].id,
    { nonNullable: true }
  );
  email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  password = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, newPassword, Validators.maxLength(24)],
  });
  passwordConfirmation = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required],
  });
  registerForm: FormGroup;
  hide = true;
  busy = false;
  /** The page that asked for a session, to go back to it. */
  returnUrl: string | null;

  constructor(
    formBuilder: FormBuilder,
    route: ActivatedRoute,
    private sharedService: SharedService,
    private notice: NoticeService,
    private authService: AuthService,
    private headerMenusService: HeaderMenusService,
    private router: Router,
    private store: Store<AppState>
  ) {
    this.registerForm = formBuilder.group(
      {
        alias: this.alias,
        avatar: this.avatar,
        email: this.email,
        password: this.password,
        passwordConfirmation: this.passwordConfirmation,
      },
      {
        validator: PasswordConfirmationValidator(
          'password',
          'passwordConfirmation'
        ),
      }
    );
    this.returnUrl = route.snapshot.queryParamMap.get('returnUrl');
    // What was already written to log in. Never in the address.
    this.email.setValue(window.history.state?.email ?? '');
  }

  async register(): Promise<void> {
    if (this.busy || !this.registerForm.valid) return;
    this.busy = true;
    const user = new NewUserDto({
      alias: this.alias.value,
      avatar: this.avatar.value,
      email: this.email.value,
      password: this.password.value,
      preferences: { language: SupportedLanguages.CA },
      likedActivities: [],
      roles: [UserRoles.learner],
    });
    this.store.dispatch(USER_ACTIONS.create({ user }));
    const { loaded, error } = await firstValueFrom(
      this.store.select('user').pipe(filter(({ loading }) => !loading))
    );
    if (!loaded) {
      this.busy = false;
      this.sharedService.errorLog(error);
      this.notice.fail(this.sharedService.errorMessage(error));
      return;
    }
    await this.comeIn(user);
  }

  /** Nobody has to write again what they have just written. */
  private async comeIn({ email, password }: NewUserDto): Promise<void> {
    const queryParams = { returnUrl: this.returnUrl };
    try {
      this.authService.setUser(
        await firstValueFrom(
          this.authService.login(new AuthLogin(email, password))
        )
      );
      this.headerMenusService.authorize();
      this.notice.say('Compte creat. Ja hi ets.');
      await this.router.navigateByUrl(this.returnUrl || '/home');
    } catch (error) {
      // There is already an account: logging in can be tried again there.
      this.sharedService.errorLog(error);
      await this.router.navigate(['/login'], { queryParams });
    }
  }
}
