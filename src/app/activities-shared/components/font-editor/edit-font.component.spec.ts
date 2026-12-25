import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { EditFontComponent } from './edit-font.component';

describe('activities-shared > components > EditFontComponent', () => {
  const FONT = {
    author: 'An author',
    work: 'A work',
    reference: 'A reference',
    year: 1999,
    display: true,
  };
  let component: EditFontComponent;

  beforeEach(() => {
    component = new EditFontComponent(TestBed.inject(FormBuilder));
    component.font = FONT as any;
    component.ngOnInit();
  });

  it('should send the source it receives', () => {
    const emit = spyOn(component.fontResponse, 'emit');
    component.emit();
    expect(emit).toHaveBeenCalledOnceWith(FONT as any);
  });

  it('should send no year when it is empty', () => {
    const emit = spyOn(component.fontResponse, 'emit');
    component.year.setValue('');
    expect(emit.calls.mostRecent().args[0]?.year).toBeNull();
  });

  it('should disable the fields when the source is hidden', () => {
    expect(component.disabled).toBeFalse();
    component.display.setValue(false);
    component.toggleDisplay();
    expect(component.disabled).toBeTrue();
  });
});
