import { ClassReport, ReportItem } from '../models/class.dto';
import { countryName } from './courses';

/** A spreadsheet runs what begins like this: it has to be only text. */
const cell = (value: string | number | null): string => {
  if (typeof value === 'number') return String(value).replace('.', ',');
  const text = value ?? '';
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};
const day = (date: string | null) =>
  date ? new Date(date).toLocaleDateString('ca') : '';

export const KINDS = { activity: 'Activitat', game: 'Partida' };

/** The report, for any spreadsheet. */
export function reportCsv(report: ClassReport): string {
  const { items, students } = report;
  const rows: (string | number | null)[][] = [
    ['Classe', report.name],
    ['Assignatura', report.subject],
    ['Curs', report.course],
    ['País', countryName(report.country)],
    ['Professor', report.teacher],
    ['Data de l’informe', day(report.generated)],
    ['Nota mitjana de la classe', report.average],
  ];
  const section = (title: string, list: ReportItem[], final: boolean) => {
    if (!list.length) return;
    rows.push([], [title]);
    rows.push([
      'Què',
      'Títol',
      'Assignada',
      'Última vegada',
      'Fetes',
      'Mitjana de qui l’ha fet',
    ]);
    for (const item of list) {
      rows.push([
        KINDS[item.kind],
        item.title + (item.pending ? ' (encara no ha acabat)' : ''),
        day(item.assigned),
        day(item.lastPlayed),
        `${item.done} de ${students.length}`,
        item.average,
      ]);
    }
    rows.push([]);
    rows.push([
      'Alumne',
      'A la classe des de',
      ...list.map(({ title }) => title),
      ...(final ? ['Nota'] : []),
    ]);
    students.forEach((student) => {
      rows.push([
        student.alias,
        day(student.joined),
        ...list.map(({ results }) => gradeOf(results, student.user)),
        ...(final ? [student.grade] : []),
      ]);
    });
  };
  section('PUNTUABLES', items.filter((item) => item.gradable), true);
  section('NO PUNTUABLES', items.filter((item) => !item.gradable), false);
  // With the mark that says that it has accents, and as here: with «;».
  return '\ufeff' + rows.map((row) => row.map(cell).join(';')).join('\r\n');
}

export const gradeOf = (
  results: ReportItem['results'],
  user: string
): number | null => results.find((result) => result.user === user)?.grade ?? null;
