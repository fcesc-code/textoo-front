import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
} from '@angular/core';
import {
  ActivityBestOptionConstructor,
  Question_ActivityBestOption,
  QuestionResponse,
} from '../../../activity-best-option/models/ActivityBestOption.dto';
import { ActivityType } from 'src/app/activities-shared/models/Activity.dto';
import { ActivityEditor } from 'src/app/activities-shared/components/edit-activity/activity-editor';
import { EditorComponent } from 'src/app/activities-shared/components/text-editor/editor.component';
import { MarkedText } from 'src/app/activities-shared/components/text-editor/question-marks';

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-best-option',
  templateUrl: './edit-best-option.component.html',
  styleUrls: ['./edit-best-option.component.sass'],
})
export class EditBestOptionComponent extends ActivityEditor<ActivityBestOptionConstructor> {
  @ViewChild(EditorComponent) textEditor?: EditorComponent;

  protected readonly type = ActivityType.BEST_OPTION;
  questions: Question_ActivityBestOption[] = [];
  marked: MarkedText = { text: '', marks: [] };

  /** The last question added, to say where its options are. */
  added = '';

  /** Numbers are not used again: undo can bring back an old mark. */
  private lastNumber = 0;

  get count(): number {
    return this.questions.length;
  }

  protected openText({ text, questions }: ActivityBestOptionConstructor): void {
    this.questions = [...(questions || [])].sort(
      (a, b) => a.position - b.position
    );
    this.lastNumber = Math.max(
      0,
      ...this.questions.map(({ id }) => parseInt(id, 10) || 0)
    );
    this.marked = { text, marks: this.questions };
  }

  textLoaded(marked: MarkedText): void {
    this.marked = marked;
    this.textOpened();
  }

  textResponse(marked: MarkedText): void {
    this.marked = marked;
    this.update();
  }

  questionResponse({ question, deleted }: QuestionResponse): void {
    if (deleted) {
      this.questions = this.questions.filter(({ id }) => id !== question.id);
      this.textEditor?.removeMark(question.id);
    } else {
      this.questions = this.questions.map((current) =>
        current.id === question.id ? question : current
      );
    }
    this.update();
  }

  addQuestion(): void {
    const id = String(++this.lastNumber);
    this.questions = [
      ...this.questions,
      {
        id,
        position: 0,
        options: [
          { index: 1, text: '', correct: true },
          { index: 2, text: '', correct: false },
        ],
      },
    ];
    this.textEditor?.addMark(id);
    this.added = id;
  }

  putInText(id: string): void {
    this.textEditor?.addMark(id);
  }

  isInText(id: string): boolean {
    return this.marked.marks.some((mark) => mark.id === id);
  }

  protected override afterSaving(): void {
    this.added = '';
  }

  protected textContent(): object {
    const place = (id: string) =>
      this.marked.marks.findIndex((mark) => mark.id === id);
    return {
      text: this.marked.text,
      questions: [...this.questions]
        .sort((a, b) => place(a.id) - place(b.id))
        .map(({ id, options }) => ({
          id,
          position: this.marked.marks[place(id)]?.position,
          options: options.map(({ text, correct }, index) => ({
            text,
            correct,
            index: index + 1,
          })),
        })),
    };
  }

  private hasWords(): boolean {
    const page = new DOMParser().parseFromString(this.marked.text, 'text/html');
    return !!page.body.textContent?.trim();
  }

  protected textProblem(): string {
    if (!this.hasWords()) return 'cal escriure el text base.';
    if (!this.questions.length) return 'cal almenys una qüestió.';
    for (const { id, options } of this.questions) {
      const where = `la qüestió ${id}`;
      if (!this.isInText(id)) return `${where} ja no és al text.`;
      if (options.some(({ text }) => !text)) {
        return `${where} té una opció sense text.`;
      }
      if (!options.some(({ correct }) => correct)) {
        return `${where} no té cap opció certa.`;
      }
    }
    return '';
  }
}
