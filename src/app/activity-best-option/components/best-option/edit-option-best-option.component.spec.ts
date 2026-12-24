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
    component.optionForm.markAsDirty();
    component.updatedValue();
    const option = { index: 2, text: 'an option', correct: true };
    expect(emit).toHaveBeenCalledOnceWith({ option, UIextraTime: false });
    component.updatedText();
    expect(emit).toHaveBeenCalledWith({ option, UIextraTime: true });
  });

  it('should not send options without changes or without text', () => {
    const emit = spyOn(component.optionResponse, 'emit');
    component.updatedText();
    component.text.setValue('');
    component.optionForm.markAsDirty();
    component.updatedText();
    component.updatedValue();
    expect(emit).not.toHaveBeenCalled();
  });

  it('should tell which option is removed', () => {
    const emit = spyOn(component.optionRemoved, 'emit');
    component.removeOption();
    expect(emit).toHaveBeenCalledOnceWith(2);
  });
});
