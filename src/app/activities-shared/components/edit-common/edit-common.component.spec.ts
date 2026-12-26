import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { SupportedLanguages } from 'src/app/shared/interfaces/global.interfaces';
import { EditCommonComponent } from './edit-common.component';

describe('activities-shared > components > EditCommonComponent', () => {
  const COMMON = {
    title: 'A title long enough',
    task: 'A description of the task',
    language: SupportedLanguages.CA,
    level: 'secondary',
    variety: 'ca-balearic',
    scores: { scorePerQuestion: 5, timeToComplete: 60 },
  };
  let component: EditCommonComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({ schemas: [NO_ERRORS_SCHEMA] });
    component = new EditCommonComponent(TestBed.inject(FormBuilder));
    component.common = COMMON;
    component.ngOnInit();
  });

  it('should send the data with the same structure it receives', () => {
    const emit = spyOn(component.commonResponse, 'emit');
    component.emit();
    expect(emit).toHaveBeenCalledOnceWith(COMMON);
  });

  it('should forget the variety when the language changes', () => {
    const emit = spyOn(component.commonResponse, 'emit');
    component.language.setValue('en');
    expect(component.varieties.map(({ id }) => id)).toContain('en-british');
    const last = emit.calls.mostRecent().args[0]!;
    expect([last.language, last.variety, last.level]).toEqual([
      SupportedLanguages.EN,
      '',
      'secondary',
    ]);
  });

  it('should send the scores as numbers', () => {
    const emit = spyOn(component.commonResponse, 'emit');
    component.scorePerQuestion.setValue('8');
    component.emit();
    expect(emit.calls.mostRecent().args[0]?.scores.scorePerQuestion).toBe(8);
  });

  it('should validate the title and the points', () => {
    expect(component.commonForm.valid).toBeTrue();
    component.title.setValue('short');
    component.scorePerQuestion.setValue(11);
    expect(component.title.hasError('minlength')).toBeTrue();
    expect(component.scorePerQuestion.hasError('max')).toBeTrue();
  });
});
