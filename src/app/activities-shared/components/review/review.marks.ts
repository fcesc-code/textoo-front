import { escapeHtml } from 'src/app/shared/utils/escape-html';

const MARKS = {
  right: 'bg-emerald-200 px-1 rounded',
  wrong: 'bg-red-200 line-through px-1 rounded',
  missing: 'bg-amber-200 px-1 rounded',
};

/** The colours of the review. The list below the text says the same. */
export const mark = (type: keyof typeof MARKS, text: string) =>
  `<span class="${MARKS[type]}">${escapeHtml(text)}</span>`;
