import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { AVATARS } from '../../constants/avatars';

/** One of a group of images. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-avatar-picker',
  template: `
    <fieldset>
      <legend class="mb-2 w-full text-center">Tria el teu avatar</legend>
      <div class="flex flex-wrap justify-center gap-2">
        @for (avatar of avatars; track avatar.id) {
          <label
            class="cursor-pointer rounded-full border-4 border-transparent p-0.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-slate-900 has-[:checked]:border-emerald-700"
            [title]="avatar.name"
          >
            <input
              type="radio"
              name="avatar"
              class="sr-only"
              [value]="avatar.id"
              [formControl]="control"
              [attr.aria-label]="avatar.name"
            />
            <app-avatar
              class="block leading-none"
              [avatar]="avatar.id"
              [alias]="alias || '?'"
              [size]="2.5"
            ></app-avatar>
          </label>
        }
      </div>
    </fieldset>
  `,
})
export class AvatarPickerComponent {
  readonly avatars = AVATARS;
  @Input({ required: true }) control!: FormControl;
  @Input() alias = '';
}
