// Datum und Zahlen im Dashboard. Ohne Server-Code, auch für Komponenten im Browser.

const TZ = "Europe/Zurich";

const dateTimeFmt = new Intl.DateTimeFormat("de-CH", { dateStyle: "medium", timeStyle: "short", timeZone: TZ });
const dateFmt = new Intl.DateTimeFormat("de-CH", { dateStyle: "medium", timeZone: TZ });
const shortFmt = new Intl.DateTimeFormat("de-CH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ });
const longDayFmt = new Intl.DateTimeFormat("de-CH", { weekday: "long", day: "numeric", month: "long", timeZone: TZ });
const hourFmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: TZ });
const numFmt = new Intl.NumberFormat("de-CH");

export const dateTime = (iso: string) => dateTimeFmt.format(new Date(iso));
export const date = (iso: string) => dateFmt.format(new Date(iso));
export const dateShort = (iso: string) => shortFmt.format(new Date(iso));
export const longDay = (ts: number) => longDayFmt.format(new Date(ts));
export const num = (n: number) => numFmt.format(n);

/** "1 Anfrage", "3 Anfragen" */
export const count = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;

/** Vergangene Zeit in Worten. `now` kommt von aussen, damit Server und Browser dasselbe anzeigen. */
export function ago(iso: string, now: number) {
  const min = Math.floor((now - Date.parse(iso)) / 60_000);
  if (min < 1) return "gerade eben";
  if (min < 60) return `vor ${min} Min.`;
  const h = Math.floor(min / 60);
  if (h < 24) return `vor ${h} Std.`;
  const d = Math.floor(h / 24);
  if (d < 31) return d === 1 ? "vor 1 Tag" : `vor ${d} Tagen`;
  return date(iso);
}

export function greeting(ts: number) {
  const h = Number(hourFmt.format(new Date(ts)));
  if (h >= 5 && h < 11) return "Guten Morgen";
  if (h >= 11 && h < 18) return "Hallo";
  return "Guten Abend";
}
