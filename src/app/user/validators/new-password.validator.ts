import { AbstractControl, ValidationErrors } from '@angular/forms';

/** The API asks for the same. */
export const PASSWORD_RULES: { text: string; passes: RegExp }[] = [
  { text: '10 caràcters o més', passes: /^.{10,}$/su },
  { text: '1 majúscula', passes: /\p{Lu}/u },
  { text: '1 minúscula', passes: /\p{Ll}/u },
  { text: '2 xifres', passes: /\d.*\d/s },
  { text: '1 símbol, com ara ! ? - o *', passes: /[^\p{L}\p{N}\s]/u },
];

/** Only for the new ones: those of before are still good to log in. */
export function newPassword({
  value,
}: AbstractControl): ValidationErrors | null {
  const fine = PASSWORD_RULES.every(({ passes }) => passes.test(value ?? ''));
  return fine ? null : { weak: true };
}
