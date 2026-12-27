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
import { KeepsChanges } from 'src/app/shared/utils/keeps-changes';
import { NoticeService } from 'src/app/shared/services/notice.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.sass'],
})
export class ProfileComponent
  extends KeepsChanges
  implements OnInit, AfterContentInit {
  supportedLanguages = LANGUAGES;
  profileUser: UserDto;

  avatar: FormControl;
  language: FormControl;
  alias: FormControl;
  email: FormControl;
  likedActivities: string[];

  profileForm: FormGroup;
  isValidForm: boolean | null;
  private lastSaved = '';

  constructor(
    private formBuilder: FormBuilder,
    private sharedService: SharedService,
    private notice: NoticeService,
    private authService: AuthService,
    private store: Store<AppState>
  ) {
    super();
    this.profileUser = new UserDto({
      _id: '',
      avatar: '',
      alias: '',
      email: '',
      password: '',
      preferences: { language: SupportedLanguages.CA },
      roles: [UserRoles.learner],
      likedActivities: [],
    });

    this.isValidForm = null;

    this.likedActivities = [];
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
    // It could be any text before: it stays until another one is chosen.
    this.avatar = new FormControl(this.profileUser.avatar);

    this.profileForm = this.formBuilder.group({
      alias: this.alias,
      email: this.email,
      language: this.language,
      avatar: this.avatar,
    });
    this.lastSaved = this.content();
  }

  get changed(): boolean {
    return this.content() !== this.lastSaved;
  }

  private content(): string {
    return JSON.stringify(this.profileForm.getRawValue());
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
              likedActivities,
            } = user;
            this.avatar.setValue(avatar);
            this.alias.setValue(alias);
            this.email.setValue(email);
            this.language.setValue(preferences?.language);
            this.likedActivities = likedActivities as string[];
            this.lastSaved = this.content();
          }
          if (error) {
            this.sharedService.errorLog(error);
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
        if (loaded) {
          this.notice.say("S'han desat els canvis.");
          return;
        }
        this.sharedService.errorLog(error);
        this.notice.fail(this.sharedService.errorMessage(error));
      });
  }

  compareLanguages(lang1: string, lang2: string): boolean {
    return lang1 === lang2;
  }
}
