import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ActivityEditor } from 'src/app/activities-shared/components/edit-activity/activity-editor';
import { ActivityTransformAspectConstructor } from 'src/app/activities-shared/models/ActivityTransformAspect.dto';
import { ActivityType } from 'src/app/activities-shared/models/Activity.dto';
import { plain, Sentence, toText } from '../../sentences';

const MAX_SENTENCES = 50;
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-edit-transform-aspect',
  templateUrl: './edit-transform-aspect.component.html',
})
export class EditTransformAspectComponent extends ActivityEditor<ActivityTransformAspectConstructor> {
  protected readonly type = ActivityType.TRANSFORM_ASPECT;
  readonly max = MAX_SENTENCES;
  /** As they are written. The solutions have one in each line. */
  rows: { key: number; text: string; solutions: string }[] = [];
  private lastKey = 0;

  get count(): number {
    return this.rows.length;
  }

  protected openText({
    text,
    questions,
  }: ActivityTransformAspectConstructor): void {
    this.rows = (questions || []).map(
      ({ start, end, providedText, validSolutions }) =>
        this.row(
          providedText || text.slice(start, end + 1),
          (validSolutions || []).join('\n')
        )
    );
    if (!this.rows.length) this.rows = [this.row()];
  }

  private row(text = '', solutions = '') {
    return { key: ++this.lastKey, text, solutions };
  }

  add(): void {
    this.rows = [...this.rows, this.row()];
    this.update();
  }

  remove(key: number): void {
    this.rows = this.rows.filter((row) => row.key !== key);
    this.update();
  }

  write(key: number, field: 'text' | 'solutions', event: Event): void {
    const { value } = event.target as HTMLTextAreaElement;
    this.rows = this.rows.map((row) =>
      row.key === key ? { ...row, [field]: value } : row
    );
    this.update();
  }

  private sentences(): Sentence[] {
    return this.rows.map(({ text, solutions }) => ({
      text: oneLine(text),
      solutions: [
        ...new Set(solutions.split('\n').map(oneLine).filter(Boolean)),
      ],
    }));
  }

  protected textContent(): object {
    return toText(this.sentences());
  }

  protected textProblem(): string {
    const sentences = this.sentences();
    if (!sentences.length) return 'cal almenys una frase.';
    for (const [i, { text, solutions }] of sentences.entries()) {
      if (plain(text).length < 2) return `falta el text de la frase ${i + 1}.`;
      if (!solutions.some(plain)) {
        return `la frase ${i + 1} no té cap resposta vàlida.`;
      }
      if (solutions.some((solution) => !plain(solution))) {
        return `una resposta de la frase ${i + 1} no té cap paraula.`;
      }
    }
    return '';
  }
}
