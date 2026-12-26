import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormGroupDirective,
  Validators,
} from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from 'src/app/auth/services/auth.service';
import { SharedService } from 'src/app/shared/services/shared.service';
import { newPassword } from '../../validators/new-password.validator';
import { PasswordConfirmationValidator } from '../../validators/confirm-password.validator';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
})
export class ChangePasswordComponent {
  currentPassword = new FormControl('', [Validators.required]);
  password = new FormControl('', [
    Validators.required,
    newPassword,
    Validators.maxLength(24),
  ]);
  confirmation = new FormControl('', [Validators.required]);
  passwordForm: FormGroup;

  saving = false;
  done = false;
  error = '';

  constructor(
    formBuilder: FormBuilder,
    private authService: AuthService,
    private sharedService: SharedService
  ) {
    this.passwordForm = formBuilder.group(
      {
        currentPassword: this.currentPassword,
        password: this.password,
        confirmation: this.confirmation,
      },
      { validator: PasswordConfirmationValidator('password', 'confirmation') }
    );
  }

  change(form: FormGroupDirective): void {
    if (this.saving) return;
    this.done = false;
    this.error = '';
    if (this.passwordForm.invalid) return;

    this.saving = true;
    this.authService
      .changePassword(
        this.currentPassword.value || '',
        this.password.value || ''
      )
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.done = true;
          form.resetForm();
        },
        error: (error) => {
          this.error = this.sharedService.errorMessage(error);
        },
      });
  }
}
