import { EditQuestionBestOptionComponent } from './edit-question-best-option.component';

describe('activity-best-option > EditQuestionBestOptionComponent', () => {
  let component: EditQuestionBestOptionComponent;
  let emit: jasmine.Spy;
  const sent = () => emit.calls.mostRecent().args[0];

  beforeEach(() => {
    component = new EditQuestionBestOptionComponent();
    component.question = {
      id: '1',
      position: 1,
      options: [
        { index: 1, text: 'a', correct: true },
        { index: 2, text: 'b', correct: false },
      ],
    };
    emit = spyOn(component.questionResponse, 'emit');
  });

  it('should tell each change at once', () => {
    const options = [
      { index: 1, text: 'one', correct: true },
      { index: 2, text: 'two', correct: false },
    ];
    options.forEach((option) => component.updateOption(option));
    expect(sent().deleted).toBeFalse();
    expect(sent().question).toEqual({ id: '1', position: 1, options });
  });

  it('should add and remove options without repeating their index', () => {
    component.addOption();
    component.removeOption(2);
    component.addOption();
    const indexes = sent().question.options.map(({ index }: any) => index);
    expect(indexes).toEqual([1, 3, 4]);
  });

  it('should know when there is no correct option', () => {
    expect(component.valid).toBeTrue();
    component.updateOption({ index: 1, text: 'a', correct: false });
    expect(component.valid).toBeFalse();
  });

  it('should tell that the question is removed', () => {
    component.removeQuestion();
    expect(sent().deleted).toBeTrue();
  });
});
