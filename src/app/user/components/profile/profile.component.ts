import { ChangeDetectionStrategy, AfterContentInit, Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/app.reducer';
import { USER_ACTIONS } from '../../actions/user.actions';
import { UserDto } from 'src/app/user/models/user.dto';
import {
  SupportedLanguages,
  UserRoles,
} from 'src/app/shared/interfaces/global.interfaces';
import { filter, take } from 'rxjs/operators';
import { LANGUAGES } from 'src/app/shared/constants/globals';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.sass'],
})
export class ProfileComponent implements OnInit, AfterContentInit {
  supportedLanguages: any[] = LANGUAGES;
  profileUser: UserDto;

  avatar: FormControl;
  language: FormControl;
  alias: FormControl;
  email: FormControl;
  likedActivities: string[];
  activeGroups: string[];

  profileForm: FormGroup;
  isValidForm: boolean | null;

  constructor(
    private formBuilder: FormBuilder,
    private sharedService: SharedService,
    private authService: AuthService,
    private store: Store<AppState>
  ) {
    this.profileUser = new UserDto({
      _id: '',
      avatar: '',
      alias: '',
      email: '',
      password: '',
      preferences: { language: SupportedLanguages.CA },
      activeGroups: [],
      roles: [UserRoles.learner],
      likedActivities: [],
    });

    this.isValidForm = null;

    this.likedActivities = [];
    this.activeGroups = [];
    this.alias = new FormControl(this.profileUser.alias, [
      Validators.required,
      Validators.minLength(5),
      Validators.maxLength(25),
    ]);
    this.email = new FormControl(this.profileUser.email, [
      Validators.required,
      Validators.email,
    ]);
    this.language = new FormControl(this.profileUser.preferences.language, [
      Validators.required,
    ]);
    this.avatar = new FormControl(this.profileUser.avatar, [
      Validators.required,
      Validators.minLength(5),
    ]);

    this.profileForm = this.formBuilder.group({
      alias: this.alias,
      email: this.email,
      language: this.language,
      avatar: this.avatar,
    });
  }
  ngOnInit(): void {
    const { userId } = this.authService.getUser();

    if (userId) {
      this.store.select('user').subscribe({
        next: ({ loaded, error, user }): void => {
          if (loaded) {
            const {
              avatar,
              alias,
              preferences,
              email,
              activeGroups,
              likedActivities,
            } = user;
            this.avatar.setValue(avatar);
            this.alias.setValue(alias);
            this.email.setValue(email);
            this.language.setValue(preferences?.language);
            this.likedActivities = likedActivities as string[];
            this.activeGroups = activeGroups as string[];
          }
          if (error) {
            this.sharedService.errorLog(error.error);
          }
        },
        error: (error): void => {
          this.sharedService.errorLog(error);
        },
      });

      this.store.dispatch(USER_ACTIONS.getById({ userId: userId }));
    }
  }

  ngAfterContentInit(): void {
    const { userId } = this.authService.getUser();
    if (userId) {
      this.store.dispatch(USER_ACTIONS.getById({ userId: userId }));
    }
  }

  updateUser(): void {
    if (this.profileForm.invalid) {
      return;
    }

    const { userId } = this.authService.getUser();
    if (!userId) return;

    this.store.dispatch(
      USER_ACTIONS.update({
        userId,
        user: {
          alias: this.alias.value,
          avatar: this.avatar.value,
          email: this.email.value,
          preferences: { language: this.language.value },
        },
      })
    );
    this.store
      .select('user')
      .pipe(
        filter(({ loading }) => !loading),
        take(1)
      )
      .subscribe(({ loaded, error }) => {
        if (error) this.sharedService.errorLog(error.error);
        this.sharedService.managementToast(
          'profileFeedback',
          loaded,
          error?.error
        );
      });
  }

  compareLanguages(lang1: string, lang2: string): boolean {
    return lang1 === lang2;
  }
}
