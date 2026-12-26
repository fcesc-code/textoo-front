import type Quill from 'quill';

/** A correct answer of the text. */
export interface Fragment {
  start: number;
  /** The place of its last letter, as in the game. */
  end: number;
}

export interface FragmentedText {
  text: string;
  /** In the order of the text. */
  fragments: Fragment[];
}

/** A piece of the editor: a text, and the mark of the fragment it is in. */
export interface Op {
  insert?: string | Record<string, unknown>;
  attributes?: Record<string, unknown>;
}

/** All that has the same mark, also in several lines. The end is not in it. */
export interface Run {
  id: string;
  from: number;
  to: number;
}

export const FRAGMENT = 'fragment';

/** The content of the editor, which always ends with a line break. */
export function toOps(text: string, fragments: Fragment[]): Op[] {
  const ops: Op[] = [];
  let last = 0;
  const add = (piece: string, attributes?: Op['attributes']) =>
    // A line break has no mark.
    piece
      .split(/(\n)/)
      .filter(Boolean)
      .forEach((insert) =>
        ops.push(insert === '\n' || !attributes ? { insert } : { insert, attributes })
      );
  [...fragments]
    .sort((a, b) => a.start - b.start)
    .forEach(({ start, end }, index) => {
      add(text.slice(last, start));
      add(text.slice(start, end + 1), { [FRAGMENT]: String(index + 1) });
      last = end + 1;
    });
  add(text.slice(last) + '\n');
  return ops;
}

/** The mark of each letter. */
export function marksOf(ops: Op[]): (string | undefined)[] {
  return ops.flatMap(({ insert, attributes }) =>
    new Array(typeof insert === 'string' ? insert.length : 1).fill(
      attributes?.[FRAGMENT]
    )
  );
}

export function textOf(ops: Op[]): string {
  return ops
    .map(({ insert }) => (typeof insert === 'string' ? insert : ' '))
    .join('');
}

export function runsOf(ops: Op[]): Run[] {
  const text = textOf(ops);
  const runs: Run[] = [];
  let from = 0;
  for (const { insert, attributes } of ops) {
    const to = from + (typeof insert === 'string' ? insert.length : 1);
    const id = attributes?.[FRAGMENT] as string | undefined;
    const last = runs[runs.length - 1];
    if (id && last?.id === id && !text.slice(last.to, from).trim()) {
      last.to = to;
    } else if (id) {
      runs.push({ id, from, to });
    }
    from = to;
  }
  return runs;
}

export function readFragments(ops: Op[]): FragmentedText {
  const text = textOf(ops);
  const fragments = runsOf(ops).flatMap(({ from, to }) => {
    // The game does not count the spaces around a selection.
    const piece = text.slice(from, to);
    const length = piece.trim().length;
    const start = from + piece.length - piece.trimStart().length;
    return length ? [{ start, end: start + length - 1 }] : [];
  });
  return { text: text.replace(/\n$/, ''), fragments };
}

/**
 * The mark of what has just been written, from `from` to `to`. Inside of a
 * fragment it is part of it. Just after it only letters are: they are of the same
 * word. A new sentence is not, and neither is what is written before it.
 */
export function markOfWritten(
  ops: Op[],
  from: number,
  to: number
): string | undefined {
  const text = textOf(ops);
  const marks = marksOf(ops);
  let before = from - 1;
  while (text[before] === '\n') before--;
  let after = to;
  while (text[after] === '\n') after++;
  if (marks[before] && marks[before] === marks[after]) return marks[before];

  const mark = marks[from];
  return marks[from - 1] === mark && /^[\p{L}\p{M}\p{N}'’·-]+$/u.test(text.slice(from, to))
    ? mark
    : undefined;
}

/** The editor keeps the mark in the letters, so it moves with them. */
export function addFragmentFormat(module: { default: typeof Quill }): void {
  const editor = module.default;
  const name = `formats/${FRAGMENT}`;
  if (editor.imports[name]) return;
  const { Attributor, Scope } = editor.import('parchment');
  editor.register(
    name,
    new Attributor(FRAGMENT, `data-${FRAGMENT}`, { scope: Scope.INLINE })
  );
}
