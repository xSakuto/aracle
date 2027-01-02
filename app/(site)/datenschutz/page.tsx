import { ADDRESS_LINE, COMPANY, host, mailto } from "@/data/company";
export const metadata = {
  alternates: { canonical: "/datenschutz" }, title: "Datenschutz" };

const sections: { n: string; id?: string; title: string; body: React.ReactNode }[] = [
  {
    n: "§ 1",
    title: "Verantwortliche Stelle",
    body: (
      <>
        Verantwortlich für die Datenbearbeitung auf dieser Website ist:
        <br />
        <br />
        {COMPANY.legalName}, {COMPANY.owner}
        <br />
        {ADDRESS_LINE}
        <br />
        <a href={mailto()} className="link-under">
          {COMPANY.email}
        </a>
      </>
    ),
  },
  {
    n: "§ 2",
    title: "Allgemeines zur Datenbearbeitung",
    body: "Wir bearbeiten personenbezogene Daten grundsätzlich nur, soweit dies zur Bereitstellung einer funktionsfähigen Website sowie unserer Inhalte und Leistungen erforderlich ist. Die Bearbeitung erfolgt auf Grundlage des Schweizer Datenschutzgesetzes (DSG) sowie, soweit anwendbar, der DSGVO der EU.",
  },
  {
    n: "§ 3",
    title: "Hosting & Server-Logfiles",
    body: (
      <>
        Diese Website wird bei Vercel Inc. gehostet. Beim Besuch werden
        automatisch technische Daten im Server-Log gespeichert:
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>IP-Adresse des anfragenden Geräts</li>
          <li>Datum und Uhrzeit des Zugriffs</li>
          <li>Aufgerufene Seite oder Datei</li>
          <li>Verwendeter Browser und Betriebssystem</li>
          <li>HTTP-Statuscode</li>
        </ul>
        <span className="mt-3 block">
          Diese Daten dienen ausschliesslich dem technischen Betrieb und der
          Sicherheit der Website.
        </span>
      </>
    ),
  },
  {
    n: "§ 4",
    title: "Kontaktaufnahme",
    body: "Wenn du uns per E-Mail oder Discord kontaktierst, werden die übermittelten Daten zur Bearbeitung deiner Anfrage gespeichert. Wir geben diese Daten nicht ohne deine Einwilligung weiter und löschen sie, sobald sie nicht mehr benötigt werden.",
  },
  {
    n: "§ 5",
    title: "Cookies & Tracking",
    body: "Für Besucherinnen und Besucher setzt diese Website keine Cookies, kein Tracking und keine Analyse-Tools ein. Es werden keine Nutzungsprofile erstellt. Dass du unseren Gruss schon gesehen hast, merkt sich nur dein eigener Browser, uns wird nichts übermittelt. Schriften werden von unserem eigenen Server geladen, nicht von Google. In den News können YouTube-Videos eingebettet sein. Sie laden erst, wenn du sie startest; dann verbindet sich dein Browser mit YouTube (Google), und Google kann Daten wie deine IP-Adresse bearbeiten und eigene Speicher im Browser anlegen.",
  },
  {
    n: "§ 5a",
    title: "Kontaktformular",
    body: "Wenn du uns über das Kontaktformular schreibst, speichern wir Name, E-Mail-Adresse, optional dein Unternehmen, Projekttyp, Beschreibung und optional den Budgetrahmen. Wir verwenden diese Angaben ausschliesslich, um deine Anfrage zu bearbeiten. Gespeichert werden sie bei Supabase Inc.; für die Benachrichtigung per E-Mail kann der Versanddienst Resend Inc. eingesetzt werden. Anfragen löschen wir, sobald sie nicht mehr benötigt werden, oder auf Wunsch sofort.",
  },
  {
    n: "§ 6",
    title: "Team-Login",
    body: "Der Login-Bereich ist nur für Mitglieder des Aracle-Teams. Für die Anmeldung wird ein technisch notwendiges Cookie gesetzt, das die Sitzung speichert. Login, Teamprofile und Profilbilder werden bei Supabase Inc. gespeichert, einem Anbieter für Datenbanken und Authentifizierung. Gespeichert werden E-Mail-Adresse, Name, Rolle, Kurzbeschreibung, Bilder und was Teammitglieder sonst selbst in ihr Profil schreiben, zum Beispiel Ort, Status, Social-Media-Links und Namen auf anderen Plattformen. Wer Discord verknüpft, dessen Discord-Name wird ebenfalls gespeichert und nur auf eigenen Wunsch angezeigt. Diese Angaben (ausser der E-Mail-Adresse) erscheinen auf der Teamseite. Teammitglieder können ihre Angaben jederzeit selbst ändern oder die Löschung verlangen.",
  },
  {
    n: "§ 6a",
    title: "Game-Server und Hosting",
    body: `Wenn du bei Aracle Cloud einen Server bestellst, bearbeiten wir Vor- und Nachname, E-Mail-Adresse, Rechnungsangaben, Bestellungen, Rechnungen, Support-Tickets sowie Anmeldedaten wie IP-Adresse und Zeitpunkt. Das Kundenkonto (${host(COMPANY.billing)}) und das Server-Panel (${host(COMPANY.panel)}) laufen auf unseren eigenen Servern im Kanton Glarus; der Zugriff erfolgt über Cloudflare Inc. Zahlungen wickelt der Zahlungsanbieter ab, den du an der Kasse wählst; Kartendaten sehen wir nicht. Spielserver verarbeiten technisch bedingt die IP-Adressen und Spielernamen der Personen, die sich verbinden. Kundendaten bewahren wir auf, solange das Konto besteht, und Rechnungsdaten so lange, wie das Gesetz es verlangt (in der Regel 10 Jahre). Serverdaten löschen wir 7 Tage nach Vertragsende.`,
  },
  {
    n: "§ 6b",
    id: "community",
    title: "Community-Seite und Spielzeit",
    body: `Auf unseren Gameservern zählen wir die aktive Spielzeit pro Spielkonto und Tag (Minecraft-UUID, Steam-ID oder Charaktername, dazu der Spielername). Auf ${host(COMPANY.community)} kannst du dich mit Discord anmelden; wir erhalten dabei nur Discord-ID, Namen und Profilbild, keine E-Mail-Adresse. Optional verknüpfst du Steam (wir erhalten nur die Steam-ID und den öffentlichen Steam-Namen); Minecraft übernehmen wir aus der Verknüpfung, die du im Discord mit /link gemacht hast. Daraus entstehen dein Profil, das Aracle-Level und die Ranglisten, ergänzt um deine XP vom Aracle-Bot und aus den Minecraft-Minigames. Vom Aracle-Bot übernehmen wir ausserdem, wie lange du in den Sprachkanälen unseres Discord-Servers warst, aber keine Gesprächsinhalte. Hast du dich angemeldet und ist dein Profil öffentlich, sind diese Stunden dort für alle sichtbar. Wer auf unseren Gameservern spielt, erscheint dort automatisch mit Spielername, Spielzeit und Level, auch ohne Anmeldung; Steam-IDs zeigen wir nicht an. Ist ein Spielkonto mit keinem Discord-Profil verknüpft, steht es als eigener Eintrag da. Nach der Anmeldung kannst du dein Profil jederzeit verbergen oder löschen, verknüpfte Spielkonten erscheinen dann nicht mehr. Ohne Anmeldung genügt eine Nachricht an ${COMPANY.email}, und wir nehmen deinen Eintrag heraus. Die Köpfe der Minecraft-Figuren lädt dein Browser von mc-heads.net, dabei wird deine IP-Adresse übermittelt. Für die Anmeldung wird ein technisch notwendiges Cookie gesetzt. Alle Daten liegen auf unseren eigenen Servern im Kanton Glarus, der Zugriff erfolgt über Cloudflare Inc.`,
  },
  {
    n: "§ 7",
    title: "Deine Rechte",
    body: (
      <>
        Du hast gemäss DSG (und soweit anwendbar der DSGVO) folgende Rechte:
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Auskunft über deine gespeicherten Daten</li>
          <li>Berichtigung unrichtiger Daten</li>
          <li>Löschung deiner Daten</li>
          <li>Einschränkung der Datenbearbeitung</li>
          <li>Datenübertragbarkeit</li>
          <li>Widerspruch gegen die Bearbeitung</li>
        </ul>
        <span className="mt-3 block">
          Anfragen an:{" "}
          <a href={mailto()} className="link-under">
            {COMPANY.email}
          </a>
        </span>
      </>
    ),
  },
  {
    n: "§ 8",
    title: "Änderungen dieser Erklärung",
    body: "Wir behalten uns vor, diese Datenschutzerklärung jederzeit anzupassen. Die jeweils aktuelle Version ist auf dieser Seite abrufbar.",
  },
];

export default function DatenschutzPage() {
  return (
    <div className="wrap pb-[var(--section)] pt-28 md:pt-36">
    <div className="inner grid grid-cols-12 gap-x-3 md:gap-x-8 gap-y-12">
      <div className="col-span-12 md:col-span-5">
        <div className="md:sticky md:top-24">
          <h1 className="display text-[clamp(2.5rem,0.8rem+4.4vw,5.75rem)]" data-split="load">
            Datenschutz
          </h1>
          <p className="lead mt-5 max-w-[28rem] text-muted" data-rise style={{ ["--i" as string]: 1 }}>
            Kurz gesagt: kein Tracking, keine Cookies für Besucher. Gespeichert
            wird nur, was der Betrieb und der Team-Login brauchen.
          </p>
        </div>
      </div>
      <div className="col-span-12 flex flex-col gap-12 md:col-span-6 md:col-start-7 md:pt-4">
        {sections.map((s) => (
          <section key={s.n} id={s.id} aria-label={s.title} data-reveal>
            <h2 className="text-[1.3125rem] tracking-[-0.02em]">{s.title}</h2>
            <div className="mt-3 text-ink/85">{s.body}</div>
          </section>
        ))}
        <p className="small text-muted">
          Stand: Januar 2027. Gemäss Schweizer DSG (SR 235.1) sowie DSGVO (EU) 2016/679.
        </p>
      </div>
    </div>
    </div>
  );
}
