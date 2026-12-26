import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { filter, finalize, switchMap, tap } from 'rxjs';
import { AppState } from 'src/app/app.reducer';
import { AUTH_ACTIONS } from 'src/app/auth/actions/auth.actions';
import { AuthService } from 'src/app/auth/services/auth.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { HeaderMenusService } from 'src/app/shared/services/header-menus.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { UserService } from '../../services/user.service';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-delete-account',
  templateUrl: './delete-account.component.html',
})
export class DeleteAccountComponent {
  currentPassword = new FormControl('', [Validators.required]);
  deleteForm = new FormGroup({ currentPassword: this.currentPassword });

  /** From the question until the answer of the server. */
  busy = false;
  deleting = false;
  error = '';

  constructor(
    private userService: UserService,
    private confirmService: ConfirmService,
    private sharedService: SharedService,
    private authService: AuthService,
    private headerMenusService: HeaderMenusService,
    private store: Store<AppState>,
    private router: Router
  ) {}

  deleteAccount(): void {
    this.error = '';
    if (this.busy || this.deleteForm.invalid) return;

    this.busy = true;
    this.confirmService
      .ask({
        title: 'Vols esborrar el teu compte?',
        text: "Aquesta acció no es pot desfer. Les teves activitats per a tothom es conservaran sense autor i ja no les podràs canviar ni esborrar. Les altres s'esborraran.",
        yes: 'Esborrar el compte',
        no: 'Cancel·lar',
      })
      .pipe(
        filter((yes) => yes),
        tap(() => (this.deleting = true)),
        switchMap(() =>
          this.userService.deleteAccount(this.currentPassword.value || '')
        ),
        finalize(() => (this.busy = this.deleting = false))
      )
      .subscribe({
        next: () => this.leave(),
        error: (error) => {
          this.error = this.sharedService.errorMessage(error);
        },
      });
  }

  private leave(): void {
    this.authService.removeUser();
    this.headerMenusService.unauthorize();
    this.store.dispatch(AUTH_ACTIONS.logout());
    this.router.navigateByUrl('/logout', { state: { accountDeleted: true } });
  }
}
