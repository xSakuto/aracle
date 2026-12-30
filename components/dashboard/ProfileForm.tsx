"use client";

import dynamic from "next/dynamic";
import { useDeferredValue, useMemo, useRef, useState, type ReactNode } from "react";
import type { SaveState } from "@/app/dashboard/actions";
import { Choice, ImageField, Panel, RichArea } from "@/components/dashboard/news/fields";
import { Check, SaveBar, useSaveForm } from "@/components/dashboard/ui/Form";
import { FilterTabs } from "@/components/dashboard/ui/ListTools";
import SocialIcon from "@/components/SocialIcon";
import type { Activity, ProfileData } from "@/components/team/MemberProfile";
import { asHex } from "@/data/news-article";
import { ACCOUNT_TYPES, cleanPage, LIMITS, PAGE_DESIGN, PAGE_SWITCHES, type PageDesignKey, type PageSwitch, type ProfilePage } from "@/data/profile-page";
import { SOCIAL_LABELS, SOCIAL_PLACEHOLDERS, SOCIAL_TYPES, cleanSocials, type Social, type SocialType } from "@/data/socials";
import { PERMISSION_LABELS, PERMISSIONS } from "@/lib/permissions";
import type { FullProfile } from "@/lib/session";

// Zeigt das echte Profil samt Bergdaten, darf darum nachladen.
const ProfilePreview = dynamic(() => import("@/components/dashboard/ProfilePreview"), {
  loading: () => <span role="status" aria-label="Vorschau lädt" className="dash-skeleton block h-[36rem] w-full" />,
});

type ProjectOption = { slug: string; title: string };
type Tab = "ueber" | "aussehen" | "accounts" | "projekte" | "verwaltung";

// Profilfarben: Firn (Marke), Gletscher, Alpwiese, Himmel, Schiefer, Alpenrose, Ocker, Abendrot, Enzian.
const ACCENTS = ["#f3f1ec", "#4fb3a9", "#6bbf59", "#5aa9e6", "#7c93c9", "#e48aa3", "#d9a441", "#e5634d", "#8f7be0"];
const MAX_PHOTO = 5 * 1024 * 1024;

const Cross = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.6}><path d="M4 4l8 8M12 4l-8 8" /></svg>
);

export default function ProfileForm({
  profile,
  action,
  admin = false,
  projects,
  tiles,
  lines,
  activity,
  counts,
  discord,
  startTab = "ueber",
}: {
  profile: FullProfile;
  action: (prev: SaveState, form: FormData) => Promise<SaveState>;
  admin?: boolean;
  projects: ProjectOption[];
  /** Für die Vorschau: Projektkacheln, Höhenlinien und eigene Beiträge, fertig vom Server */
  tiles: Record<string, ReactNode>;
  lines: ReactNode;
  activity: Activity[];
  counts: { news: number; updates: number };
  /** Zeile für den Discord-Login, nur am eigenen Profil */
  discord?: ReactNode;
  startTab?: Tab;
}) {
  const { state, pending, dirty, touch, form } = useSaveForm(action);
  const [tab, setTab] = useState<Tab>(startTab);
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [bio, setBio] = useState(profile.bio);
  const [quote, setQuote] = useState(profile.quote);
  const [location, setLocation] = useState(profile.location);
  const [since, setSince] = useState(profile.member_since ?? "");
  const [contactEmail, setContactEmail] = useState(profile.contact_email ?? "");
  const [accent, setAccent] = useState(profile.accent);
  const [photo, setPhoto] = useState(profile.photo_url ?? "");
  const [socials, setSocials] = useState<Social[]>(profile.socials);
  const [tags, setTags] = useState(profile.projects);
  const [page, setPageState] = useState(profile.page);
  // Als Text getippt, beim Speichern eine Liste
  const [words, setWords] = useState(profile.page.tags.join(", "));
  const [uploads, setUploads] = useState(0);
  const [upload, setUpload] = useState<{ busy: boolean; error?: string }>({ busy: false });
  const fileRef = useRef<HTMLInputElement>(null);

  const titleOf = useMemo(() => Object.fromEntries(projects.map((p) => [p.slug, p.title])), [projects]);
  const freeProjects = projects.filter((p) => !tags.some((t) => t.slug === p.slug));
  const setPage = (part: Partial<ProfilePage>) => {
    setPageState((x) => ({ ...x, ...part }));
    touch();
  };
  const design = (...keys: PageDesignKey[]) =>
    keys.map((k) => (
      <Choice key={k} label={PAGE_DESIGN[k].label} options={PAGE_DESIGN[k].options} value={page.design[k]} onChange={(v) => { setPageState((x) => ({ ...x, design: { ...x.design, [k]: v } })); touch(); }} />
    ));
  const busy = (n: 1 | -1) => setUploads((u) => u + n);

  async function uploadImage(file: File): Promise<string> {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error("Bitte ein JPG, PNG oder WebP wählen.");
    if (file.size > MAX_PHOTO) throw new Error("Das Bild ist grösser als 5 MB.");
    const path = `${profile.id}/${Date.now()}.${file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1]}`;
    const { createBrowserSupabase } = await import("@/lib/supabase/browser");
    const supabase = createBrowserSupabase();
    const { error } = await supabase.storage.from("avatars").upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
    if (error) throw new Error(`Hochladen fehlgeschlagen: ${error.message}`);
    return supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  }

  async function onPhoto(file: File) {
    setUpload({ busy: true });
    try {
      setPhoto(await uploadImage(file));
      touch();
      setUpload({ busy: false });
    } catch (err) {
      setUpload({ busy: false, error: err instanceof Error ? err.message : "Hochladen fehlgeschlagen." });
    }
  }

  const draft = { ...page, tags: words.split(/[,\n]/) };
  const shown = useDeferredValue(
    JSON.stringify({ name, role: admin ? role : profile.role, bio, quote, location, since, contactEmail, accent, photo, socials, tags, draft }),
  );
  const preview = useMemo((): ProfileData => {
    const v = JSON.parse(shown);
    return {
      name: v.name, role: v.role, bio: v.bio, quote: v.quote, accent: v.accent,
      photo: v.photo || undefined,
      lead: profile.is_lead,
      socials: cleanSocials(v.socials),
      contactEmail: v.contactEmail || undefined,
      location: v.location || undefined,
      memberSince: v.since || undefined,
      discord: profile.discord_username ?? undefined,
      projects: v.tags.map((t: { slug: string; role: string }) => ({ ...t, title: titleOf[t.slug] ?? t.slug })),
      ...counts,
      activity,
      page: cleanPage(v.draft),
    };
  }, [shown, profile.is_lead, profile.discord_username, titleOf, counts, activity]);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "ueber", label: "Über mich" },
    { key: "aussehen", label: "Aussehen" },
    { key: "accounts", label: "Accounts", count: socials.length + page.accounts.length || undefined },
    { key: "projekte", label: "Projekte", count: tags.length || undefined },
    ...(admin ? [{ key: "verwaltung" as const, label: "Verwaltung" }] : []),
  ];
  const area = (key: Tab) => ({ hidden: tab !== key, className: tab === key ? "flex flex-col gap-5" : undefined });

  return (
    <form {...form} noValidate className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]">
      <input type="hidden" name="id" value={profile.id} />
      <input type="hidden" name="photo_url" value={photo} />
      <input type="hidden" name="accent" value={accent} />
      <input type="hidden" name="socials" value={JSON.stringify(socials)} />
      <input type="hidden" name="page" value={JSON.stringify(draft)} />
      {admin && <input type="hidden" name="projects" value={JSON.stringify(tags)} />}

      <div className="flex min-w-0 flex-col gap-5">
        <FilterTabs label="Bereich" options={tabs} value={tab} onChange={setTab} />

        {/* Alle Bereiche bleiben im Formular, sichtbar ist nur einer */}
        <div {...area("ueber")}>
          <Panel title="Du">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="dash-label">Name</label>
                <input id="name" name="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className="dash-input" />
              </div>
              {admin ? (
                <div>
                  <label htmlFor="role" className="dash-label">Rolle</label>
                  <input id="role" name="role" maxLength={80} value={role} onChange={(e) => setRole(e.target.value)} placeholder="z.B. Creative & Photography" className="dash-input" />
                </div>
              ) : (
                <div>
                  <p className="dash-label">Rolle</p>
                  <p className="text-sm">{profile.role || "Noch keine Rolle"}</p>
                  <p className="dash-help">Die Rolle legt Joel fest.</p>
                </div>
              )}
              <div>
                <label htmlFor="ptitle" className="dash-label">Benutzertitel</label>
                <input id="ptitle" maxLength={60} value={page.title} onChange={(e) => setPage({ title: e.target.value })} placeholder="Frei wählbar, steht unter deinem Namen" className="dash-input" />
              </div>
              <div>
                <label htmlFor="pstatus" className="dash-label">Status</label>
                <input id="pstatus" maxLength={120} value={page.status} onChange={(e) => setPage({ status: e.target.value })} placeholder="Woran bist du gerade?" className="dash-input" />
              </div>
              <div>
                <label htmlFor="location" className="dash-label">Ort</label>
                <input id="location" name="location" maxLength={80} autoComplete="off" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="z.B. Glarus" className="dash-input" />
              </div>
              {admin ? (
                <div>
                  <label htmlFor="member_since" className="dash-label">Dabei seit</label>
                  <input id="member_since" name="member_since" type="date" value={since} onChange={(e) => setSince(e.target.value)} className="dash-input nums" />
                </div>
              ) : (
                <div>
                  <p className="dash-label">Dabei seit</p>
                  <p className="nums text-sm">{since ? since.split("-").reverse().join(".") : "Noch nicht eingetragen"}</p>
                  <p className="dash-help">Trägt Joel ein.</p>
                </div>
              )}
            </div>
          </Panel>

          <Panel title="Vorstellung">
            <div>
              <label htmlFor="bio" className="dash-label">Kurz</label>
              <textarea id="bio" name="bio" rows={3} maxLength={400} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Was machst du bei Aracle? Zwei, drei Sätze reichen." className="dash-input !min-h-0" />
              <p className="dash-help mt-1 flex justify-between gap-4"><span>Steht auch in der Teamübersicht.</span><span className="nums">{bio.length} / 400</span></p>
            </div>
            <RichArea id="pabout" label="Ausführlich" rows={8} max={LIMITS.about} value={page.about} onChange={(about) => setPage({ about })} placeholder="Erzähl mehr, wenn du magst. Mit Titeln, Listen und Links." />
            <div>
              <label htmlFor="quote" className="dash-label">Persönliches Zitat</label>
              <textarea id="quote" name="quote" maxLength={200} rows={2} value={quote} onChange={(e) => setQuote(e.target.value)} placeholder="Ein Satz, der zu dir passt. Ohne Anführungszeichen." className="dash-input !min-h-0" />
              <p className="dash-help mt-1 flex justify-between gap-4"><span>Erscheint auch auf der Startseite und unter Team.</span><span className="nums">{quote.length} / 200</span></p>
            </div>
            <div>
              <label htmlFor="psign" className="dash-label">Signatur</label>
              <textarea id="psign" maxLength={300} rows={2} value={page.signature} onChange={(e) => setPage({ signature: e.target.value })} placeholder="Steht ganz unten auf deinem Profil" className="dash-input !min-h-0" />
            </div>
          </Panel>

          <Panel title="Steckbrief" help="Eigene Zeilen neben deinem Profil">
            {page.facts.length > 0 && (
              <ul className="flex flex-col gap-2">
                {page.facts.map((f, i) => {
                  const set = (part: Partial<typeof f>) => setPage({ facts: page.facts.map((x, j) => (j === i ? { ...x, ...part } : x)) });
                  return (
                    <li key={i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-2">
                      <input aria-label={`Zeile ${i + 1}, Bezeichnung`} maxLength={40} value={f.k} onChange={(e) => set({ k: e.target.value })} placeholder="Lieblingsspiel" className="dash-input" />
                      <input aria-label={`Zeile ${i + 1}, Inhalt`} maxLength={120} value={f.v} onChange={(e) => set({ v: e.target.value })} className="dash-input" />
                      <button type="button" aria-label={`Zeile ${i + 1} entfernen`} onClick={() => setPage({ facts: page.facts.filter((_, j) => j !== i) })} className="dash-icon-btn"><Cross /></button>
                    </li>
                  );
                })}
              </ul>
            )}
            {page.facts.length < LIMITS.facts && (
              <button type="button" onClick={() => setPage({ facts: [...page.facts, { k: "", v: "" }] })} className="dash-btn-quiet self-start">Zeile hinzufügen</button>
            )}
            <div>
              <label htmlFor="ptags" className="dash-label">Kann und mag</label>
              <input id="ptags" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Schnitt, Motorräder, Godot" className="dash-input" />
              <p className="dash-help mt-1">Mit Komma trennen, höchstens {LIMITS.tags}.</p>
            </div>
          </Panel>
        </div>

        <div {...area("aussehen")}>
          <Panel title="Foto" help="Mindestens 800 Pixel breit, höchstens 5 MB">
            <div className="flex flex-wrap items-center gap-3">
              {photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="Dein Foto" className="h-16 w-16 rounded-[var(--radius)] object-cover object-top" />
              )}
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => { if (e.target.files?.[0]) void onPhoto(e.target.files[0]); e.target.value = ""; }} />
              <button type="button" onClick={() => fileRef.current?.click()} disabled={upload.busy} className="dash-btn-quiet">
                {upload.busy ? "Lädt hoch…" : photo ? "Anderes Foto wählen" : "Foto hochladen"}
              </button>
              {photo && <button type="button" onClick={() => { setPhoto(""); touch(); }} className="dash-link min-h-8">Foto entfernen</button>}
            </div>
            {upload.error && <p role="alert" className="text-sm text-danger">{upload.error}</p>}
            {design("foto", "look")}
          </Panel>

          <Panel title="Kopf">
            {design("kopf")}
            {page.design.kopf === "bild" && (
              <>
                <ImageField label="Banner" value={page.cover} onChange={(cover) => setPage({ cover })} onBusy={busy} upload={uploadImage} help="Querformat, am besten 2000 Pixel breit. Höchstens 5 MB." />
                {page.cover && (
                  <label className="block text-sm">
                    <span className="flex justify-between"><span>Ausschnitt, oben nach unten</span><span className="nums text-muted">{page.y} %</span></span>
                    <input type="range" min={0} max={100} value={page.y} onChange={(e) => setPage({ y: Number(e.target.value) })} className="mt-2 w-full accent-[var(--color-aqua)]" />
                  </label>
                )}
              </>
            )}
            {design("schrift")}
          </Panel>

          <Panel title="Farben">
            <div role="group" aria-label="Profilfarbe">
              <p className="dash-label">Profilfarbe</p>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={accent === c}
                    aria-label={`Farbe ${c}`}
                    onClick={() => { setAccent(c); touch(); }}
                    className="h-9 w-9 rounded-full border-4 border-surface outline outline-1 outline-transparent transition-transform hover:scale-110 active:scale-95 aria-pressed:outline-ink"
                    style={{ background: c }}
                  />
                ))}
                <label className="dash-choice flex cursor-pointer items-center gap-2">
                  Eigene
                  <input type="color" value={accent} onChange={(e) => setAccent(asHex(e.target.value) || accent)} className="h-5 w-7 cursor-pointer bg-transparent" />
                </label>
              </div>
            </div>
            {design("grund")}
          </Panel>

          <Panel title="Anzeigen">
            <div className="grid sm:grid-cols-2">
              {(Object.keys(PAGE_SWITCHES) as PageSwitch[])
                .filter((k) => k !== "discord")
                .map((k) => (
                  <Check key={k} checked={page.an[k]} onChange={(e) => setPage({ an: { ...page.an, [k]: e.target.checked } })}>{PAGE_SWITCHES[k]}</Check>
                ))}
            </div>
            {design("start")}
            <p className="dash-help">Abzeichen vergibt niemand von Hand. Sie ergeben sich aus deinen Jahren im Team, deinen Projekten, Beiträgen und verknüpften Konten.</p>
          </Panel>
        </div>

        <div {...area("accounts")}>
          <Panel title="Discord">
            {discord ?? <p className="text-sm text-muted">{profile.discord_username ? `Verknüpft als ${profile.discord_username}.` : "Noch nicht verknüpft. Das macht die Person selbst in ihrem Profil."}</p>}
            {profile.discord_username && (
              <Check checked={page.an.discord} onChange={(e) => setPage({ an: { ...page.an, discord: e.target.checked } })}>
                {admin ? "Discord-Namen auf dem Profil zeigen" : PAGE_SWITCHES.discord}
              </Check>
            )}
          </Panel>
          <Panel title="Social Media" help="Eigene Kanäle">
          {socials.length === 0 && (
            <p className="text-sm text-muted">Noch keine Links. Füg deinen ersten hinzu.</p>
          )}
          <ul className="flex flex-col gap-2">
            {socials.map((s, i) => (
              <li key={i} className="grid grid-cols-[7.5rem_minmax(0,1fr)_auto] gap-2 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto]">
                <label className="sr-only" htmlFor={`social-type-${i}`}>Plattform</label>
                <select
                  id={`social-type-${i}`}
                  value={s.type}
                  onChange={(e) => {
                    const next = [...socials];
                    next[i] = { ...s, type: e.target.value as SocialType };
                    setSocials(next);
                  }}
                  className="dash-input"
                >
                  {SOCIAL_TYPES.map((t) => (
                    <option key={t} value={t}>{SOCIAL_LABELS[t]}</option>
                  ))}
                </select>
                <label className="sr-only" htmlFor={`social-url-${i}`}>Link</label>
                <input
                  id={`social-url-${i}`}
                  type="url"
                  inputMode="url"
                  spellCheck={false}
                  autoComplete="off"
                  value={s.url}
                  placeholder={SOCIAL_PLACEHOLDERS[s.type]}
                  onChange={(e) => {
                    const next = [...socials];
                    next[i] = { ...s, url: e.target.value };
                    setSocials(next);
                  }}
                  className="dash-input"
                />
                <button
                  type="button"
                  aria-label={`${SOCIAL_LABELS[s.type]} entfernen`}
                  onClick={() => {
                    setSocials(socials.filter((_, j) => j !== i));
                    touch();
                  }}
                  className="dash-icon-btn"
                >
                  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.6}>
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          {socials.length < 12 && (
            <button
              type="button"
              onClick={() => {
                const unused = SOCIAL_TYPES.find((t) => !socials.some((s) => s.type === t)) ?? "website";
                setSocials([...socials, { type: unused, url: "" }]);
                touch();
              }}
              className="dash-btn-quiet self-start"
            >
              Link hinzufügen
            </button>
          )}
          </Panel>
          <Panel title="Weitere Konten" help="Spiele, Musik und anderes">
            {page.accounts.length > 0 && (
              <ul className="flex flex-col gap-2">
                {page.accounts.map((a, i) => {
                  const set = (part: Partial<typeof a>) => setPage({ accounts: page.accounts.map((x, j) => (j === i ? { ...x, ...part } : x)) });
                  return (
                    <li key={i} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:grid-cols-[9.5rem_minmax(0,1fr)_minmax(0,1.3fr)_auto]">
                      <select aria-label={`Konto ${i + 1}, Plattform`} value={a.type} onChange={(e) => set({ type: e.target.value })} className="dash-input">
                        {ACCOUNT_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </select>
                      <button type="button" aria-label={`${a.type} entfernen`} onClick={() => setPage({ accounts: page.accounts.filter((_, j) => j !== i) })} className="dash-icon-btn sm:order-last"><Cross /></button>
                      <input aria-label={`Konto ${i + 1}, Name`} maxLength={60} value={a.name} onChange={(e) => set({ name: e.target.value })} placeholder="Name dort" className="dash-input max-sm:col-span-2" />
                      <input aria-label={`Konto ${i + 1}, Link`} type="url" spellCheck={false} value={a.url} onChange={(e) => set({ url: e.target.value })} placeholder="https:// (freiwillig)" className="dash-input max-sm:col-span-2" />
                    </li>
                  );
                })}
              </ul>
            )}
            {page.accounts.length < LIMITS.accounts && (
              <button type="button" onClick={() => setPage({ accounts: [...page.accounts, { type: ACCOUNT_TYPES[0], name: "", url: "" }] })} className="dash-btn-quiet self-start">Konto hinzufügen</button>
            )}
          </Panel>
          <Panel title="Kontakt">
            <div>
              <label htmlFor="contact_email" className="dash-label">Öffentliche E-Mail</label>
              <input id="contact_email" name="contact_email" type="email" autoComplete="off" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="vorname@aracle.ch" className="dash-input" />
              <p className="dash-help mt-1">Damit erscheint «Nachricht schreiben» auf dem Profil. Leer lassen, wenn du das nicht willst. Dein Login bleibt privat.</p>
            </div>
          </Panel>
        </div>

        <div {...area("projekte")}>
          <Panel title="Projekte" help={admin ? "Beteiligung und Rolle" : "Die Zuordnung macht Joel"}>
          {tags.length === 0 && <p className="text-sm text-muted">Noch keinem Projekt zugeordnet.</p>}
          <ul className="flex flex-col gap-2">
            {tags.map((t, i) => (
              <li key={t.slug} className={admin ? "grid grid-cols-[minmax(0,1fr)_minmax(0,10rem)_auto] items-center gap-2" : "flex items-baseline justify-between gap-4 text-sm"}>
                <span className="text-sm font-medium">{titleOf[t.slug] ?? t.slug}</span>
                {admin ? (
                  <>
                    <label className="sr-only" htmlFor={`tag-role-${i}`}>Rolle in {titleOf[t.slug]}</label>
                    <input
                      id={`tag-role-${i}`}
                      value={t.role}
                      placeholder="Rolle"
                      onChange={(e) => {
                        const next = [...tags];
                        next[i] = { ...t, role: e.target.value };
                        setTags(next);
                      }}
                      className="dash-input"
                    />
                    <button
                      type="button"
                      aria-label={`${titleOf[t.slug]} entfernen`}
                      onClick={() => {
                        setTags(tags.filter((x) => x.slug !== t.slug));
                        touch();
                      }}
                      className="dash-icon-btn"
                    >
                      <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.6}>
                        <path d="M4 4l8 8M12 4l-8 8" />
                      </svg>
                    </button>
                  </>
                ) : (
                  <span className="text-muted">{t.role}</span>
                )}
              </li>
            ))}
          </ul>
          {admin && freeProjects.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <label className="sr-only" htmlFor="add-project">Projekt hinzufügen</label>
              <select
                id="add-project"
                defaultValue=""
                onChange={(e) => {
                  if (!e.target.value) return;
                  setTags([...tags, { slug: e.target.value, role: "" }]);
                  e.target.value = "";
                  touch();
                }}
                className="dash-input max-w-[16rem]"
              >
                <option value="">Projekt hinzufügen…</option>
                {freeProjects.map((p) => (
                  <option key={p.slug} value={p.slug}>{p.title}</option>
                ))}
              </select>
            </div>
          )}
          </Panel>
          {tags.length > 0 && (
            <Panel title="Angeheftet" help={`Höchstens ${LIMITS.pins}, gross auf der Übersicht`}>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => {
                  const at = page.pins.indexOf(t.slug);
                  return (
                    <button
                      key={t.slug}
                      type="button"
                      aria-pressed={at >= 0}
                      disabled={at < 0 && page.pins.length >= LIMITS.pins}
                      onClick={() => setPage({ pins: at >= 0 ? page.pins.filter((s) => s !== t.slug) : [...page.pins, t.slug] })}
                      className="dash-choice"
                    >
                      {at >= 0 && <span className="nums mr-1.5 text-muted">{at + 1}</span>}
                      {titleOf[t.slug] ?? t.slug}
                    </button>
                  );
                })}
              </div>
            </Panel>
          )}
        </div>

        {admin && (
          <div {...area("verwaltung")}>
            <Panel title="Zugang und Anzeige">
            <div>
              <label htmlFor="email" className="dash-label">Login-E-Mail</label>
              <input
                id="email"
                name="email"
                type="email"
                spellCheck={false}
                autoComplete="off"
                defaultValue={profile.email ?? ""}
                placeholder="name@beispiel.ch"
                className="dash-input"
              />
              <p className="dash-help mt-1">
                {profile.user_id
                  ? "Hat sich schon eingeloggt."
                  : "Mit dieser Adresse kann sich die Person selbst einloggen."}
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["visible", "Profil öffentlich lesbar (Website, Projektseiten)", profile.visible],
                  ["listed", "Zusätzlich auf der /team-Übersicht zeigen", profile.listed],
                  ["is_lead", "Oben als Leitung zeigen", profile.is_lead],
                  ["is_admin", "Vollzugriff: darf das ganze Dashboard verwalten", profile.is_admin],
                ] as const
              ).map(([key, label, on]) => (
                <Check key={key} name={key} defaultChecked={on}>{label}</Check>
              ))}
            </div>
            <p className="dash-help">
              «Öffentlich lesbar» ohne «Teamseite zeigen» heisst: die Person erscheint nur auf
              Projektseiten, an denen sie zugeordnet ist (z. B. Zelda DE), nicht in der Team-Übersicht.
            </p>

            <div>
              <p className="dash-label">Dashboard-Rechte</p>
              <p className="dash-help mb-2">
                Einzelne Bereiche freigeben, ohne Vollzugriff zu geben. Bei «Vollzugriff» oben unnötig.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {PERMISSIONS.map((perm) => (
                  <Check key={perm} name="permissions" value={perm} defaultChecked={profile.permissions.includes(perm)}>
                    {PERMISSION_LABELS[perm]}
                  </Check>
                ))}
              </div>
            </div>

            <div className="max-w-[10rem]">
              <label htmlFor="sort" className="dash-label">Reihenfolge</label>
              <input id="sort" name="sort" type="number" min={0} max={9999} defaultValue={profile.sort} className="dash-input nums" />
              <p className="dash-help mt-1">Kleinere Zahl steht weiter oben.</p>
            </div>
            </Panel>
          </div>
        )}

        <SaveBar state={state} pending={pending} dirty={dirty} disabled={upload.busy || uploads > 0} label="Änderungen speichern" />
      </div>

      <aside aria-label="Vorschau" className="min-w-0 xl:sticky xl:top-6">
        <ProfilePreview m={preview} tiles={tiles} lines={lines} />
      </aside>
    </form>
  );
}
