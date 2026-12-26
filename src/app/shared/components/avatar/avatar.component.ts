import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { avatarOf } from '../../constants/avatars';

/** Always next to the alias, so it says nothing by itself. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-avatar',
  template: `
    <span
      aria-hidden="true"
      class="inline-flex shrink-0 items-center justify-center rounded-full font-semibold uppercase text-white"
      [style.background-color]="color"
      [style.width.rem]="size"
      [style.height.rem]="size"
      [style.font-size.rem]="size / 2"
      [style.line-height]="1"
      >{{ letter }}</span
    >
  `,
})
export class AvatarComponent {
  @Input() avatar = '';
  @Input() alias = '';
  /** In rem. */
  @Input() size = 1.75;

  get color(): string {
    return avatarOf(this.avatar ?? '', this.alias ?? '').color;
  }

  get letter(): string {
    return [...(this.alias ?? '').trim()][0] ?? '';
  }
}
