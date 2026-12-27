export const LANGUAGES = [
  { short: 'CA', long: 'Català' },
  { short: 'ES', long: 'Castellà' },
  { short: 'EN', long: 'Anglès' },
];

/** Where or how a language is spoken. The API has the same list. */
export const VARIETIES: Record<string, { id: string; name: string }[]> = {
  ca: [
    { id: 'ca-central', name: 'Central' },
    { id: 'ca-northwestern', name: 'Nord-occidental' },
    { id: 'ca-franja', name: 'Franja de Ponent' },
    { id: 'ca-valencian', name: 'Valencià' },
    { id: 'ca-balearic', name: 'Balear' },
    { id: 'ca-northern', name: 'Septentrional' },
    { id: 'ca-algherese', name: 'Alguerès' },
  ],
  es: [
    { id: 'es-peninsular', name: 'Peninsular' },
    { id: 'es-andalusian', name: 'Andalús' },
    { id: 'es-canary', name: 'Canari' },
    { id: 'es-mexican', name: 'Mexicà i centreamericà' },
    { id: 'es-caribbean', name: 'Caribeny' },
    { id: 'es-andean', name: 'Andí' },
    { id: 'es-chilean', name: 'Xilè' },
    { id: 'es-rioplatense', name: 'Rioplatenc' },
  ],
  en: [
    { id: 'en-british', name: 'Britànic' },
    { id: 'en-american', name: 'Nord-americà' },
    { id: 'en-irish', name: 'Irlandès' },
    { id: 'en-canadian', name: 'Canadenc' },
    { id: 'en-australian', name: 'Australià' },
  ],
};

export const LEVELS = [
  { id: 'secondary', name: 'Secundària' },
  { id: 'university', name: 'Primer de carrera' },
];
