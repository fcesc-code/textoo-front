import { TextSelection } from '../../models/ActivitySelectText.dto';

/**
 * What is selected in the page, as places of the text of the activity. Each
 * line of the text is a paragraph of the page. Returns null when nothing is.
 */
export function textSelection(
  selection: Selection,
  page: Element,
  text: string
): TextSelection | null {
  const range = selection.getRangeAt(0);
  const from = placeInText(page, range.startContainer, range.startOffset);
  const to = placeInText(page, range.endContainer, range.endOffset);

  const piece = text.slice(from, to);
  const selected = piece.trim();
  if (!selected) return null;
  const start = from + piece.length - piece.trimStart().length;
  return { selected, start, end: start + selected.length - 1 };
}

/** A selection can also start or end outside of the text. */
function placeInText(page: Element, node: Node, offset: number): number {
  let place = 0;
  for (const line of Array.from(page.children)) {
    const range = document.createRange();
    range.selectNodeContents(line);
    const side = range.comparePoint(node, offset);
    if (side < 0) return place;
    if (side === 0) {
      range.setEnd(node, offset);
      return place + range.toString().length;
    }
    place += (line.textContent || '').length + 1;
  }
  return place;
}
