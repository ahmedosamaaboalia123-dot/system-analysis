/** Gregorian + Hijri (Umm al-Qura) date helpers. ISO strings (YYYY-MM-DD) are the storage format. */
const hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const greg = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
const parse = (iso: string) => new Date(iso + 'T12:00:00');
export const toHijri = (iso?: string) => (iso ? hijri.format(parse(iso)) : '');
export const toGregorian = (iso?: string) => (iso ? greg.format(parse(iso)) : '');
export const nightsBetween = (a?: string, b?: string) => (a && b ? Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5) : 0);
