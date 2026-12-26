import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  NgZone,
  Output,
} from '@angular/core';
import type Quill from 'quill';
import type { Delta } from 'quill';
import {
  addFragmentFormat,
  Fragment,
  FRAGMENT,
  FragmentedText,
  markOfWritten,
  Op,
  readFragments,
  runsOf,
  toOps,
} from './fragments';

/** A plain text, where the correct answers are marked. */
@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-fragment-editor',
  template: `<quill-editor
    [modules]="modules"
    [formats]="formats"
    placeholder="Escriu aquí el text..."
    [beforeRender]="beforeRender"
    (onEditorCreated)="created($event)"
  ></quill-editor>`,
  styleUrls: ['./fragment-editor.component.sass'],
})
export class FragmentEditorComponent {
  /** The text and the fragments at the start. Later changes are not read. */
  @Input() text = '';
  @Input() fragments: Fragment[] = [];
  @Output() loaded: EventEmitter<FragmentedText> = new EventEmitter();
  @Output() editorResponse: EventEmitter<FragmentedText> = new EventEmitter();

  formats = [FRAGMENT];
  modules = {
    toolbar: false,
    // Undo is only for what the person does, not for loading the text.
    history: { userOnly: true },
    clipboard: {
      // What is pasted has no marks: a copy is not another answer.
      matchers: [[Node.ELEMENT_NODE, plain]],
    },
  };
  beforeRender = () => import('quill').then(addFragmentFormat);

  private quill!: Quill;
  /** Two fragments that touch each other have different marks. */
  private lastMark = 0;

  constructor(private zone: NgZone) {}

  created(quill: Quill): void {
    this.quill = quill;
    this.lastMark = this.fragments.length;
    quill.setContents(toOps(this.text, this.fragments), 'silent');
    quill.on('text-change', (change, _before, source) => {
      // Undo and redo put everything as it was.
      if (source === 'user' && !quill.history.ignoreChange) {
        this.markWritten(change.ops);
      }
      this.tell(this.editorResponse);
    });
    this.tell(this.loaded);
  }

  /** Marks what is selected, and returns why it can not, or an empty text. */
  mark(): string {
    const { index, length } = this.quill.getSelection(true);
    const piece = this.ops
      .map(({ insert }) => insert)
      .join('')
      .slice(index, index + length);
    const from = index + piece.length - piece.trimStart().length;
    const to = from + piece.trim().length;
    if (to - from < 2) return 'Selecciona primer almenys dues lletres del text.';

    this.quill.history.cutoff();
    // A letter is only in one fragment.
    runsOf(this.ops)
      .filter((run) => run.from < to && run.to > from)
      .forEach((run) => this.setMark(run.from, run.to, false));
    this.setMark(from, to, String(++this.lastMark));
    this.quill.setSelection(to, 0, 'user');
    return '';
  }

  removeMark({ start }: Fragment): void {
    const run = runsOf(this.ops).find(
      ({ from, to }) => from <= start && start < to
    );
    if (!run) return;
    this.quill.history.cutoff();
    this.setMark(run.from, run.to, false);
  }

  private get ops(): Op[] {
    return this.quill.getContents().ops;
  }

  private setMark(from: number, to: number, mark: string | false): void {
    this.quill.formatText(from, to - from, FRAGMENT, mark, 'user');
  }

  private markWritten(change: Delta['ops']): void {
    let place = 0;
    for (const { retain, insert } of change) {
      if (typeof retain === 'number') place += retain;
      if (typeof insert !== 'string') continue;
      const end = place + insert.length;
      if (insert.trim() || insert.includes(' ')) {
        const mark = markOfWritten(this.ops, place, end);
        const now = this.quill.getFormat(place, insert.length)[FRAGMENT];
        if (mark !== now) this.setMark(place, end, mark || false);
      }
      place = end;
    }
  }

  /** The editor works outside the zone, where the page is not refreshed. */
  private tell(output: EventEmitter<FragmentedText>): void {
    this.zone.run(() => output.emit(readFragments(this.ops)));
  }
}

function plain(_node: Node, delta: Delta): Delta {
  delta.ops.forEach((op) => {
    if (op.attributes) delete op.attributes[FRAGMENT];
  });
  return delta;
}
