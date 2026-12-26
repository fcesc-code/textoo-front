import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ButtonComponent } from './button.component';

describe('shared > ButtonComponent', () => {
  let fixture: ComponentFixture<ButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ButtonComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ButtonComponent);
    fixture.detectChanges();
  });

  it('should tell the main action from the others', () => {
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    expect(button.className).not.toContain('button-main');
    fixture.componentRef.setInput('main', true);
    fixture.componentRef.setInput('text', 'Desar');
    fixture.detectChanges();
    expect(button.className).toContain('button-main');
    expect(button.textContent?.trim()).toBe('Desar');
  });
});
