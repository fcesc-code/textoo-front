import type Quill from 'quill';
import type { Parchment } from 'quill';

/**
 * The place of a question is a number of characters from the start of the HTML.
 * In the editor each question is a piece of its own, a mark, so it moves with
 * the text. The numbers are read again from the marks.
 */
export interface Mark {
  id: string;
  position: number;
}

export interface MarkedText {
  /** The HTML without the marks. */
  text: string;
  /** In the order of the text. */
  marks: Mark[];
}

export const MARK_CLASS = 'question-mark';
export const MARK_ATTRIBUTE = 'data-question';

const escape = (id: string) =>
  id.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export function addMarks(text: string, marks: Mark[]): string {
  let result = '';
  let last = 0;
  for (const { id, position } of [...marks].sort(
    (a, b) => a.position - b.position
  )) {
    result += text.slice(last, position);
    result += `<span class="${MARK_CLASS}" ${MARK_ATTRIBUTE}="${escape(id)}"></span>`;
    last = position;
  }
  return result + text.slice(last);
}

export function readMarks(root: Element): MarkedText {
  const copy = root.cloneNode(true) as Element;
  // What the editor adds for itself.
  copy.querySelectorAll('.ql-ui, .ql-cursor').forEach((e) => e.remove());

  const ids: string[] = [];
  copy.querySelectorAll(`[${MARK_ATTRIBUTE}]`).forEach((mark) => {
    ids.push(mark.getAttribute(MARK_ATTRIBUTE) || '');
    // A character that no text uses.
    mark.replaceWith('\uE000');
  });

  const [first, ...rest] = copy.innerHTML.replace(/\uFEFF/g, '').split('\uE000');
  let text = first;
  const marks = rest.map((piece, index) => {
    const mark = { id: ids[index], position: text.length };
    text += piece;
    return mark;
  });
  return { text, marks };
}

/** A mark is a piece that the editor moves, copies and deletes whole. */
export function addMarkFormat(module: { default: typeof Quill }): void {
  const name = 'formats/question';
  const { imports } = module.default;
  if (!imports[name]) module.default.register(name, markFormat(module.default));
}

function markFormat(editor: typeof Quill) {
  const Embed = editor.import('blots/embed') as typeof Parchment.EmbedBlot;
  return class QuestionMark extends Embed {
    static override blotName = 'question';
    static override tagName = 'span';
    static override className = MARK_CLASS;

    static override create(id: string): HTMLElement {
      const node = super.create(id) as HTMLElement;
      node.setAttribute(MARK_ATTRIBUTE, id);
      node.textContent = `PREGUNTA ${id}`;
      node.style.cssText = 'background: yellow; font-weight: bold';
      return node;
    }

    static override value(node: HTMLElement): string | null {
      return node.getAttribute(MARK_ATTRIBUTE);
    }
  };
}
