import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { AVATARS, avatarOf } from '../../constants/avatars';
import { SharedModule } from '../../shared.module';
import { AvatarPickerComponent } from './avatar-picker.component';

describe('shared > components > avatar', () => {
  it('should choose one of the group', () => {
    TestBed.configureTestingModule({
      imports: [SharedModule, RouterTestingModule],
    });
    const fixture = TestBed.createComponent(AvatarPickerComponent);
    fixture.componentInstance.control = new FormControl(AVATARS[0].id);
    fixture.componentInstance.alias = 'berta';
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const options = element.querySelectorAll<HTMLInputElement>('input');
    expect(options.length).toBe(AVATARS.length);
    expect(options[0].checked).toBeTrue();
    options[2].click();
    expect(fixture.componentInstance.control.value).toBe(AVATARS[2].id);
    expect(element.textContent).toContain('b');
  });

  it('should have a colour for the texts of before, always the same', () => {
    expect(avatarOf('my photo', 'berta')).toBe(avatarOf('', 'berta'));
    expect(avatarOf(AVATARS[3].id, 'berta')).toBe(AVATARS[3]);
  });
});
