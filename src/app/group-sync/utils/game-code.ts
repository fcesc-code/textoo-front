/** Without the letters and numbers that look like others: 0 O 1 I L. */
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LENGTH = 6;
/** The games created before have the long id that Firestore gives. */
const CODE = new RegExp(`^([${LETTERS}]{${LENGTH}}|[A-Za-z0-9]{20})$`);

/** What somebody has written: a short code can be in small letters. */
export function toGameCode(text: string): string {
  const code = text.trim();
  return code.length === LENGTH ? code.toUpperCase() : code;
}

export const isGameCode = (text: string): boolean =>
  CODE.test(toGameCode(text));
