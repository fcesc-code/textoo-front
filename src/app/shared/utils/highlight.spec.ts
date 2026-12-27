import { highlight, wordsOf } from './highlight';

describe('shared > utils > highlight', () => {
  const show = (text: string, search: string) =>
    highlight(text, wordsOf(search))
      .map(({ text, found }) => (found ? `[${text}]` : text))
      .join('');

  it('should mark each word, whatever its accents and capitals', () => {
    expect(show("L'Àvia és a Mèxic", 'avia mexic')).toBe("L'[Àvia] és a [Mèxic]");
    expect(show('col·legi, col·legi', 'col·')).toBe('[col·]legi, [col·]legi');
    expect(show('barbaritat', 'bar arb')).toBe('[barbar]itat');
  });

  it('should leave the text as it is without a search', () => {
    expect(show('Els animals', ' ')).toBe('Els animals');
    expect(show('Els animals', 'z')).toBe('Els animals');
    expect(show('e\u0301s', 'es')).toBe('[e\u0301s]');
  });
});
