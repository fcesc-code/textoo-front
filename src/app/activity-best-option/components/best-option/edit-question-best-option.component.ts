import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import {
  Option_ActivityBestOption,
  Question_ActivityBestOption,
  QuestionResponse,
} from '../../../activity-best-option/models/ActivityBestOption.dto';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-question-best-option',
  templateUrl: './edit-question-best-option.component.html',
  styleUrls: ['./edit-question-best-option.component.sass'],
})
export class EditQuestionBestOptionComponent {
  @Input() question: Question_ActivityBestOption = {
    id: '',
    position: 0,
    options: [],
  };
  /** False when its mark has been deleted from the text. */
  @Input() inText = true;
  @Output() questionResponse: EventEmitter<QuestionResponse> =
    new EventEmitter();
  /** To put its mark in the text again. */
  @Output() markAsked: EventEmitter<string> = new EventEmitter();

  get valid(): boolean {
    return this.question.options.some(({ correct }) => correct);
  }

  updateOption(updated: Option_ActivityBestOption): void {
    this.changeOptions(
      this.question.options.map((option) =>
        option.index === updated.index ? updated : option
      )
    );
  }

  removeOption(index: number): void {
    this.changeOptions(
      this.question.options.filter((option) => option.index !== index)
    );
  }

  addOption(): void {
    const { options } = this.question;
    const index = Math.max(0, ...options.map((option) => option.index)) + 1;
    this.changeOptions([...options, { index, text: '', correct: false }]);
  }

  removeQuestion(): void {
    this.questionResponse.emit({ question: this.question, deleted: true });
  }

  private changeOptions(options: Option_ActivityBestOption[]): void {
    this.question = { ...this.question, options };
    this.questionResponse.emit({ question: this.question, deleted: false });
  }
}
