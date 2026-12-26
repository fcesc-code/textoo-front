import { TestBed } from '@angular/core/testing';
import { GameCodeComponent } from './game-code.component';

describe('group-sync > components > GameCodeComponent', () => {
  const copyWith = async (write: () => Promise<void>) => {
    const writeText = spyOn(navigator.clipboard, 'writeText').and.callFake(
      write
    );
    TestBed.configureTestingModule({ declarations: [GameCodeComponent] });
    const fixture = TestBed.createComponent(GameCodeComponent);
    fixture.componentInstance.code = 'ABC234';
    fixture.detectChanges();
    await fixture.componentInstance.copy();
    fixture.detectChanges();
    return { writeText, text: fixture.nativeElement.textContent as string };
  };
  const LINK = `${window.location.origin}/games/join/ABC234`;

  it('should show the code and copy the link', async () => {
    const { writeText, text } = await copyWith(() => Promise.resolve());
    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(text).toContain('ABC234');
    expect(text).toContain('Enllaç copiat');
  });

  it('should show the link when it can not be copied', async () => {
    const { text } = await copyWith(() => Promise.reject(new Error('no')));
    expect(text).toContain(LINK);
  });
});
