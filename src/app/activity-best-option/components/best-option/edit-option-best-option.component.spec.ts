import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { EditOptionBestOptionComponent } from './edit-option-best-option.component';

describe('activity-best-option > EditOptionBestOptionComponent', () => {
  let component: EditOptionBestOptionComponent;

  beforeEach(() => {
    component = new EditOptionBestOptionComponent(TestBed.inject(FormBuilder));
    component.option = { index: 2, text: 'an option', correct: false };
    component.ngOnInit();
  });

  it('should send the changes with the index of the option', () => {
    const emit = spyOn(component.optionResponse, 'emit');
    component.correct.setValue(true);
    const option = { index: 2, text: 'an option', correct: true };
    expect(emit).toHaveBeenCalledOnceWith(option);
  });

  it('should also send that the text is empty', () => {
    const emit = spyOn(component.optionResponse, 'emit');
    component.text.setValue(' ');
    const option = { index: 2, text: '', correct: false };
    expect(emit).toHaveBeenCalledOnceWith(option);
  });

  it('should tell which option is removed', () => {
    const emit = spyOn(component.optionRemoved, 'emit');
    component.removeOption();
    expect(emit).toHaveBeenCalledOnceWith(2);
  });
});
