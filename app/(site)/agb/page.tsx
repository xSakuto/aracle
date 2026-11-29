import Descent from "@/components/alpine/Descent";

export const metadata = {
  alternates: { canonical: "/agb" },
  title: "AGB",
  description: "Allgemeine Geschäftsbedingungen für Game-Server und Hosting bei Aracle Cloud.",
};

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Geltungsbereich",
    body: (
      <>
        Diese Bedingungen gelten für alle Game-Server und Hosting-Leistungen, die du bei Aracle Cloud
        bestellst, insbesondere über{" "}
        <a href="https://billing.aracle.ch" className="underline underline-offset-2 hover:text-ink">billing.aracle.ch</a>.
        Anbieterin ist J. Nef Aracle, Media &amp; Design, Joel-Sananda Nef, Büel-Waid 12, 8750 Glarus, Schweiz.
        Abweichende Bedingungen gelten nur, wenn wir sie schriftlich bestätigen.
      </>
    ),
  },
  {
    title: "Vertragsschluss und Konto",
    body: "Der Vertrag kommt zustande, wenn du eine Bestellung abschickst und wir den Server bereitstellen. Du musst mindestens 16 Jahre alt sein oder die Zustimmung deiner Eltern haben. Deine Angaben müssen stimmen, und du schützt deine Zugangsdaten vor Dritten.",
  },
  {
    title: "Leistung",
    body: "Wir stellen dir einen Server mit den Ressourcen des gewählten Pakets bereit (Arbeitsspeicher, Speicherplatz, Rechenleistung) und den Zugang über panel.aracle.ch. Die Server laufen auf eigener Hardware im Kanton Glarus. Wir geben uns Mühe, dass sie rund um die Uhr erreichbar sind, garantieren aber keine bestimmte Verfügbarkeit. Wartungen kündigen wir nach Möglichkeit vorher an.",
  },
  {
    title: "Preise und Zahlung",
    body: "Es gelten die Preise zum Zeitpunkt der Bestellung in Schweizer Franken. Wir sind nicht mehrwertsteuerpflichtig (Art. 10 MWSTG), es wird keine MWST ausgewiesen. Bezahlt wird im Voraus für die gewählte Laufzeit. Rechnungen sind bei Erhalt fällig. Ist eine Rechnung nach Fälligkeit nicht bezahlt, können wir den Server sperren, und nach weiteren 14 Tagen ohne Zahlung kündigen und löschen.",
  },
  {
    title: "Laufzeit und Kündigung",
    body: "Die Laufzeit beträgt einen oder drei Monate, je nach Wahl bei der Bestellung, und verlängert sich automatisch um dieselbe Dauer. Du kannst jederzeit über billing.aracle.ch auf das Ende der laufenden Periode kündigen. Bereits bezahlte Zeiträume erstatten wir nicht zurück, ausser wir haben einen längeren Ausfall selbst verschuldet. Aus wichtigem Grund, etwa bei Verstössen gegen diese Bedingungen, können beide Seiten fristlos kündigen.",
  },
  {
    title: "Deine Pflichten",
    body: "Du nutzt den Server nur für rechtmässige Zwecke. Nicht erlaubt sind insbesondere Angriffe auf andere Systeme, Spam, Kryptomining, das Verbreiten urheberrechtlich geschützter Inhalte ohne Erlaubnis und Inhalte, die gegen Schweizer Recht verstossen. Für Inhalte, Plugins, Mods und Benutzer auf deinem Server bist du verantwortlich. Gefährdet dein Server den Betrieb anderer Kunden, dürfen wir ihn vorübergehend stoppen.",
  },
  {
    title: "Daten und Backups",
    body: "Jedes Paket enthält Backup-Plätze im Panel. Für das Sichern deiner Daten bist du selbst verantwortlich. Nach dem Ende des Vertrags löschen wir den Server und alle Daten darauf nach 7 Tagen endgültig. Wie wir personenbezogene Daten bearbeiten, steht in der Datenschutzerklärung.",
  },
  {
    title: "Haftung",
    body: "Wir haften für Schäden, die wir vorsätzlich oder grobfahrlässig verursachen. Im Übrigen ist die Haftung, soweit gesetzlich zulässig, auf den Betrag beschränkt, den du in den letzten 12 Monaten für den betroffenen Server bezahlt hast. Für Datenverluste, entgangenen Gewinn und Ausfälle durch Dritte, etwa Stromnetz, Internetanbieter oder Spielehersteller, haften wir nicht.",
  },
  {
    title: "Änderungen",
    body: "Wir können diese Bedingungen und die Preise anpassen. Änderungen teilen wir dir mindestens 30 Tage vorher per E-Mail mit. Bist du nicht einverstanden, kannst du auf das Inkrafttreten hin kündigen.",
  },
  {
    title: "Recht und Gerichtsstand",
    body: "Es gilt Schweizer Recht. Gerichtsstand ist Glarus, soweit kein zwingender Gerichtsstand gilt, etwa für Konsumentinnen und Konsumenten an ihrem Wohnsitz.",
  },
];

export default function AgbPage() {
  return (
    <div className="wrap pb-[var(--section)] pt-28 md:pt-36">
    <div className="inner grid grid-cols-12 gap-x-3 md:gap-x-8 gap-y-12">
      <div className="col-span-12 md:col-span-5">
        <div className="md:sticky md:top-24">
          <h1 className="display text-[clamp(2.5rem,0.8rem+4.4vw,5.75rem)]" data-split="load">
            AGB
          </h1>
          <p className="lead mt-5 max-w-[28rem] text-muted" data-rise style={{ ["--i" as string]: 1 }}>
            Die Regeln für Game-Server und Hosting bei Aracle Cloud, kurz und verständlich.
          </p>
          <Descent className="mt-14 hidden w-[12rem] md:block" />
        </div>
      </div>
      <div className="col-span-12 flex flex-col gap-12 md:col-span-6 md:col-start-7 md:pt-4">
        {sections.map((s) => (
          <section key={s.title} aria-label={s.title} data-reveal>
            <h2 className="text-[1.3125rem] tracking-[-0.02em]">{s.title}</h2>
            <div className="mt-3 text-ink/85">{s.body}</div>
          </section>
        ))}
        <p className="small text-muted">
          Stand: November 2026. Fragen an{" "}
          <a href="mailto:info@aracle.ch" className="underline underline-offset-2 hover:text-ink">info@aracle.ch</a>.
        </p>
      </div>
    </div>
    </div>
  );
}
