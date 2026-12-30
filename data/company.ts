// Alle Firmenangaben an einem Ort. Name, Adresse, E-Mail oder Links ändern?
// Nur hier. Impressum, Datenschutz, AGB, Fusszeile, Kontakt, Formulare,
// Google-Daten und Statusmeldungen übernehmen den Wert von selbst.
export const COMPANY = {
  /** Kurzer Name, wie er überall auf der Seite steht */
  brand: "Aracle",
  /** Offizieller Name der Firma */
  legalName: "J. Nef | Aracle",
  legalForm: "Einzelfirma",
  owner: "Joel-Sananda Nef",

  street: "Büel-Waid 12",
  zip: "8750",
  city: "Glarus",
  region: "GL",
  country: "Schweiz",
  countryCode: "CH",

  email: "info@aracle.ch",
  /** Ein Satz, der sagt, was Aracle ist */
  claim: "Create. Connect. Inspire.",
  tagline: "Kreation und Technik aus Glarus",
  founded: "2017",

  vat: { status: "Nicht MWST-pflichtig", note: "gemäss Art. 10 MWSTG" },
  register: "Nicht eingetragen",

  url: "https://aracle.ch",
  billing: "https://billing.aracle.ch",
  panel: "https://panel.aracle.ch",
  community: "https://community.aracle.ch",

  discord: "https://discord.gg/BgpKdzBYtD",
  instagram: { handle: "@aracle.ch", url: "https://www.instagram.com/aracle.ch/" },
  x: { handle: "@AracleCH", url: "https://x.com/AracleCH" },
} as const;

/** 8750 Glarus */
export const CITY_LINE = `${COMPANY.zip} ${COMPANY.city}`;
/** Büel-Waid 12, 8750 Glarus, Schweiz */
export const ADDRESS_LINE = `${COMPANY.street}, ${CITY_LINE}, ${COMPANY.country}`;
/** Link zum Schreiben, optional mit Betreff und Text */
export function mailto(subject?: string, body?: string) {
  const q = [subject && `subject=${encodeURIComponent(subject)}`, body && `body=${encodeURIComponent(body)}`].filter(Boolean).join("&");
  return `mailto:${COMPANY.email}${q ? `?${q}` : ""}`;
}
/** billing.aracle.ch statt https://billing.aracle.ch */
export const host = (url: string) => new URL(url).host;
