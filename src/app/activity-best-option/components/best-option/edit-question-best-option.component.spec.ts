import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { EditQuestionBestOptionComponent } from './edit-question-best-option.component';

describe('activity-best-option > EditQuestionBestOptionComponent', () => {
  let component: EditQuestionBestOptionComponent;
  let emit: jasmine.Spy;

  beforeEach(() => {
    component = new EditQuestionBestOptionComponent(
      TestBed.inject(FormBuilder)
    );
    component.question = {
      id: '1',
      position: 1,
      options: [
        { index: 1, text: 'a', correct: true },
        { index: 2, text: 'b', correct: false },
      ],
    };
    component.ngOnInit();
    emit = spyOn(component.questionResponse, 'emit');
  });

  afterEach(() => component.ngOnDestroy());

  it('should wait until the user stops typing', fakeAsync(() => {
    const option = { index: 2, text: 'changed', correct: false };
    component.optionResponse({ option, UIextraTime: true });
    tick(700);
    expect(emit).not.toHaveBeenCalled();
    tick(100);
    const { question, deleted } = emit.calls.mostRecent().args[0];
    expect(deleted).toBeFalse();
    expect(question.id).toBe('1');
    expect(question.options[1]).toEqual(option);
  }));

  it('should add and remove options', () => {
    component.addOption();
    expect(component.options.map(({ index }) => index)).toEqual([1, 2, 3]);
    component.optionRemoved(2);
    expect(component.options.map(({ index }) => index)).toEqual([1, 3]);
  });

  it('should not send a question without a correct option', () => {
    component.question = { id: '2', position: 2, options: [] };
    component.valid = false;
    component.ngOnInit();
    component.save();
    expect(emit).not.toHaveBeenCalled();
  });

  it('should tell that the question is removed', () => {
    component.removeQuestion();
    expect(emit.calls.mostRecent().args[0].deleted).toBeTrue();
  });
});
