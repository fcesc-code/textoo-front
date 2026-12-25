import { HighlightTextPipe } from '../../pipes/highlight-text.pipe';
import { ImproveBreaklinesPipe } from '../../pipes/improve-breaklines.pipe';
import { TextSelection } from '../../models/ActivitySelectText.dto';
import { textSelection } from './play-select-text.get-selection-utils';

describe('activity > components > select-text > textSelection', () => {
  const TEXT = `a) Un gos (petit)
borda <fort> & bé

  * A casa? Sí
Un gos gran i un gos vell`;
  let page: HTMLElement;

  // As the page of the game writes it.
  const show = (selections: TextSelection[] = []) => {
    page.innerHTML = new ImproveBreaklinesPipe().transform(
      new HighlightTextPipe().transform(TEXT, selections)
    );
  };
  const letter = (word: string, last = false): [Node, number] => {
    const nodes = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    while (nodes.nextNode()) {
      const place = (nodes.currentNode as Text).data.indexOf(word);
      if (place >= 0) {
        return [nodes.currentNode, place + (last ? word.length : 0)];
      }
    }
    throw new Error(`${word} is not in one piece of the page`);
  };
  const select = (from: [Node, number], to: [Node, number]) => {
    const selection = window.getSelection()!;
    selection.setBaseAndExtent(...from, ...to);
    return textSelection(selection, page, TEXT);
  };

  beforeEach(() => {
    page = document.createElement('section');
    document.body.append(page);
    show();
  });

  afterEach(() => page.remove());

  it('should find the place of any words, also with signs', () => {
    for (const words of ['gos (petit)', '<fort> & bé', '* A casa?', 'vell']) {
      const start = TEXT.indexOf(words);
      const expected = { selected: words, start, end: start + words.length - 1 };
      expect(select(letter(words), letter(words, true))).toEqual(expected);
      expect(select(letter(words, true), letter(words))).toEqual(expected);
    }
  });

  it('should find the right one of two equal words', () => {
    show([{ selected: 'gran', start: TEXT.indexOf('gran'), end: TEXT.indexOf('gran') + 3 }]);
    const start = TEXT.lastIndexOf('gos');
    const [node, place] = letter(' vell');
    expect(select([node, place - 3], [node, place])?.start).toBe(start);
  });

  it('should find words of several lines', () => {
    const words = '(petit)\nborda';
    const start = TEXT.indexOf(words);
    expect(select(letter('(petit)'), letter('borda', true))).toEqual({
      selected: words,
      start,
      end: start + words.length - 1,
    });
  });

  it('should leave out the spaces and what is out of the text', () => {
    const start = TEXT.lastIndexOf('vell');
    const after: [Node, number] = [document.body, document.body.childNodes.length];
    expect(select(letter(' vell'), after)).toEqual({
      selected: 'vell',
      start,
      end: TEXT.length - 1,
    });
    const [node, place] = letter(' gran');
    expect(select([node, place], [node, place + 1])).toBeNull();
  });
});
