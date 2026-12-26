import type Quill from 'quill';
import type { Parchment } from 'quill';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  NgZone,
  Output,
} from '@angular/core';
import {
  addMarkFormat,
  addMarks,
  Mark,
  MARK_ATTRIBUTE,
  MarkedText,
  readMarks,
} from './question-marks';

const TOOLS = {
  color: 'Color del text',
  background: 'Color de fons',
  size: 'Mida del text',
  align: 'Alineació',
};

@Component({
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-editor',
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.sass'],
})
export class EditorComponent {
  blured: boolean;
  focused: boolean;

  editorOptions = {
    toolbar: {
      container: [
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote', 'code-block'],
        [{ header: 1 }, { header: 2 }],
        [{ list: 'ordered' }, { list: 'bullet' }],
        [{ script: 'sub' }, { script: 'super' }],
        [{ indent: '-1' }, { indent: '+1' }],
        [{ size: ['small', 'normal', 'large', 'huge'] }],
        [{ color: [] }, { background: [] }],
        [{ align: [] }],
        ['clean'],
      ],
    },
    // Undo is only for what the person does, not for loading the text.
    history: { userOnly: true },
  };

  /** Every editor waits for the marks, also while another one loads them. */
  beforeRender = () => import('quill').then(addMarkFormat);

  private quill?: Quill;
  private ids = new Set<string>();

  constructor(private zone: NgZone) {
    this.focused = false;
    this.blured = false;
  }
  /** The text and the marks at the start. Later changes are not read. */
  @Input() text = '';
  @Input() marks: Mark[] = [];
  /** The text as the editor writes it, before any change. */
  @Output() loaded: EventEmitter<MarkedText> = new EventEmitter();
  @Output() editorResponse: EventEmitter<MarkedText> = new EventEmitter();

  created(event: Quill) {
    this.ids = new Set(this.marks.map(({ id }) => id));
    // Loading a text moves the focus here. A new activity starts at the title.
    if (this.text) {
      event.clipboard.dangerouslyPasteHTML(addMarks(this.text, this.marks));
    }
    this.quill = event;
    this.nameTools();
    this.tell(this.loaded);
  }

  /** The lists of the bar have no name for the screen readers. */
  private nameTools(): void {
    const bar = (
      this.quill?.getModule('toolbar') as { container?: HTMLElement } | undefined
    )?.container;
    for (const [tool, name] of Object.entries(TOOLS)) {
      bar
        ?.querySelector(`.ql-${tool} .ql-picker-label`)
        ?.setAttribute('aria-label', name);
    }
  }

  changed(): void {
    // Removing a mark is another change, which arrives here again.
    if (!this.quill || this.removeWrongMark()) return;
    this.tell(this.editorResponse);
  }

  /** The editor works outside the zone, where the page is not refreshed. */
  private tell(output: EventEmitter<MarkedText>): void {
    const { root } = this.quill!;
    this.zone.run(() => output.emit(readMarks(root)));
  }

  /** Where the cursor is, or was before pressing a button. */
  addMark(id: string): void {
    this.ids.add(id);
    if (!this.quill) return;
    const { index, length } = this.quill.getSelection(true);
    this.quill.insertEmbed(index + length, 'question', id, 'user');
    this.quill.setSelection(index + length + 1, 0, 'user');
  }

  /** For a question that is deleted. */
  removeMark(id: string): void {
    this.ids.delete(id);
    this.removeWrongMark();
  }

  /** A mark can be copied, or come back with undo when it has no question. */
  private removeWrongMark(): boolean {
    if (!this.quill) return false;
    const editor = this.quill.constructor as typeof Quill;
    const seen = new Set<string>();
    for (const node of this.quill.root.querySelectorAll(
      `[${MARK_ATTRIBUTE}]`
    )) {
      const id = node.getAttribute(MARK_ATTRIBUTE) || '';
      if (this.ids.has(id) && !seen.has(id)) {
        seen.add(id);
        continue;
      }
      const mark = editor.find(node) as Parchment.EmbedBlot;
      this.quill.deleteText(this.quill.getIndex(mark), 1);
      return true;
    }
    return false;
  }

  focus($event: unknown) {
    this.focused = true;
    this.blured = false;
  }

  blur($event: unknown) {
    this.focused = false;
    this.blured = true;
  }
}
