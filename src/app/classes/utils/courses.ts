/** The course of a day: they begin in August. */
export function courseOf(date: Date): string {
  const year = date.getFullYear() - (date.getMonth() < 7 ? 1 : 0);
  return `${year}-${year + 1}`;
}

/** From two years ago until the next one, and the one that was chosen. */
export function courses(chosen = '', now = new Date()): string[] {
  const year = Number(courseOf(now).slice(0, 4));
  const near = [1, 0, -1, -2].map((n) => `${year + n}-${year + n + 1}`);
  return [...new Set([...near, chosen])].filter(Boolean).sort().reverse();
}

/** Where the languages of the site are taught the most. */
const CODES =
  'ES AD FR IT GB IE US CA AU NZ PT DE BE CH NL AR BO CL CO CR CU DO EC SV GT GQ HN MX NI PA PY PE PR UY VE';
const names = new Intl.DisplayNames(['ca'], { type: 'region' });

export const countryName = (code = ''): string =>
  /^[A-Z]{2}$/.test(code) ? names.of(code) ?? code : code;

export const COUNTRIES = CODES.split(' ')
  .map((code) => ({ code, name: countryName(code) }))
  .sort((a, b) => a.name.localeCompare(b.name, 'ca'));

/** The subject, the course and the country, if they are known. */
export const describeClass = ({
  subject,
  course,
  country,
}: {
  subject?: string;
  course?: string;
  country?: string;
}): string =>
  [subject, course && `curs ${course}`, countryName(country)]
    .filter(Boolean)
    .join(' · ');
