import { plain } from './plain';

export interface Part {
  text: string;
  found: boolean;
}

export const wordsOf = (search: string): string[] =>
  plain(search).split(/\s+/).filter(Boolean);

/** Splits a text where the words are, whatever their accents and capitals. */
export function highlight(text: string, words: string[]): Part[] {
  if (!words.length) return [{ text, found: false }];
  let simple = '';
  /** The place in the text of each letter of the simple one. */
  const places: number[] = [];
  let place = 0;
  for (const letter of text) {
    const without = plain(letter);
    simple += without;
    for (let i = 0; i < without.length; i++) places.push(place);
    place += letter.length;
  }
  const marked = new Array<boolean>(text.length).fill(false);
  for (const word of words) {
    let at = simple.indexOf(word);
    while (at >= 0) {
      const end = places[at + word.length] ?? text.length;
      marked.fill(true, places[at], end);
      at = simple.indexOf(word, at + word.length);
    }
  }
  const parts: Part[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last?.found === marked[i]) last.text += text[i];
    else parts.push({ text: text[i], found: marked[i] });
  }
  return parts;
}
