"use client";

import dynamic from "next/dynamic";
import { memo, useCallback, useDeferredValue, useMemo, useRef, useState, type ReactNode } from "react";
import type { SaveState } from "@/app/dashboard/actions";
import BlockEditor, { type ProjectOption } from "@/components/dashboard/news/BlockEditor";
import DesignPanel from "@/components/dashboard/news/DesignPanel";
import { ImageField, insertAt, Panel, pastedImage, RichArea, uploadNewsImage } from "@/components/dashboard/news/fields";
import WebsitePreview from "@/components/dashboard/news/WebsitePreview";
import { Check, SaveBar, useSaveForm } from "@/components/dashboard/ui/Form";
import { FilterTabs } from "@/components/dashboard/ui/ListTools";
import type { ProjectCards } from "@/components/news/Article";
import Markdown, { Inline } from "@/components/news/Markdown";
import { composeMessage, TEMPLATES, TOPICS, topicOf, asTemplate, type NewsPost } from "@/data/news";
import { mapTexts, type Article, type Block } from "@/data/news-article";
import { NEWS_TEMPLATES, templatesFor } from "@/data/news-templates";
import { convertShortcodes, type CustomEmoji } from "@/lib/emoji";

// Hunderte Knöpfe und Bilder: lädt erst, wenn jemand die Auswahl öffnet.
const EmojiPicker = dynamic(() => import("@/components/dashboard/EmojiPicker"), {
  ssr: false,
  loading: () => <div role="status" aria-label="Emojis werden geladen" className="dash-skeleton h-72 w-full" />,
});

export interface NewsFormValues {
  id: string;
  topic: string;
  template: string;
  title: string;
  body: string;
  signature: string;
  useEmbed: boolean;
  imageUrl: string;
  published: boolean;
  publishLocal: string;
  article: Article;
}

const MENTIONS = Object.fromEntries(TOPICS.map((t) => [t.key, t.label]));
type Tab = "nachricht" | "artikel" | "gestaltung" | "termin";

export default function NewsForm({
  post,
  action,
  emojis,
  defaultSignature,
  canEditSignature,
  projects,
  author,
  arts,
  startTab = "nachricht",
}: {
  post: NewsFormValues;
  action: (prev: SaveState, form: FormData) => Promise<SaveState>;
  emojis: CustomEmoji[];
  defaultSignature: string;
  /** Nur die Leitung darf die Signatur ändern. Der Server erzwingt das ebenfalls. */
  canEditSignature: boolean;
  projects: ProjectCards;
  /** Wer in der Vorschau als Autor steht */
  author: NewsPost["author"];
  /** Gezeichnete Berge pro Thema, für Beiträge ohne Titelbild */
  arts: Record<string, ReactNode>;
  startTab?: Tab;
}) {
  const { state, pending, dirty, touch, form } = useSaveForm(action);
  const [tab, setTab] = useState<Tab>(startTab);
  const [view, setView] = useState<"web" | "discord">("web");
  const [topic, setTopic] = useState(post.topic);
  const [template, setTemplate] = useState(post.template);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const [signature, setSignature] = useState(post.signature);
  const [useEmbed, setUseEmbed] = useState(post.useEmbed);
  const [imageUrl, setImageUrlState] = useState(post.imageUrl);
  const [article, setArticleState] = useState(post.article);
  const [publishAt, setPublishAt] = useState(post.publishLocal);
  const [uploads, setUploads] = useState(0);
  const [tplId, setTplId] = useState("");
  const [picker, setPicker] = useState(false);
  // Zuletzt benutztes Textfeld, dort landen die Emojis
  const lastField = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const setArticle = useCallback((fn: (a: Article) => Article) => {
    setArticleState(fn);
    touch();
  }, [touch]);
  const setBlocks = useCallback((fn: (l: Block[]) => Block[]) => setArticle((a) => ({ ...a, blocks: fn(a.blocks) })), [setArticle]);
  const setImageUrl = useCallback((url: string) => {
    setImageUrlState(url);
    touch();
  }, [touch]);
  const onBusy = useCallback((n: 1 | -1) => setUploads((u) => u + n), []);

  const t = topicOf(topic);
  const available = templatesFor(topic);
  const options = useMemo<ProjectOption[]>(() => Object.entries(projects).map(([slug, p]) => ({ slug, title: p.title })), [projects]);

  function loadTemplate() {
    const tpl = NEWS_TEMPLATES.find((x) => x.id === tplId);
    if (!tpl) return;
    if ((title.trim() || body.trim()) && !window.confirm("Titel und Text durch die Vorlage ersetzen?")) return;
    setTitle(tpl.title);
    setBody(tpl.body);
    setTemplate(tpl.kind);
    touch();
  }

  // Bleibt über alle Tastendrücke dieselbe Funktion, damit die Emoji-Auswahl nicht mitrendert.
  const insert = useCallback((text: string) => {
    const el = lastField.current?.isConnected ? lastField.current : document.querySelector<HTMLInputElement>("#title");
    if (el) insertAt(el, text);
  }, []);

  // Vorschau und Zähler dürfen beim Tippen einen Moment hinterherhinken, das Feld nicht.
  const lateTitle = useDeferredValue(title);
  const lateBody = useDeferredValue(body);
  const lateSignature = useDeferredValue(signature);
  const lateArticle = useDeferredValue(article);
  const bodyLength = useMemo(() => convertShortcodes(lateBody, emojis).length, [lateBody, emojis]);
  const preview = useMemo(() => {
    const convert = (s: string) => convertShortcodes(s, emojis);
    return {
      title: convert(lateTitle),
      body: convert(lateBody),
      signature: convert(lateSignature),
      article: mapTexts(lateArticle, convert),
      topic,
      template: asTemplate(template),
      imageUrl: imageUrl || null,
      author,
      // Als Schweizer Datum gelesen genügt für die Vorschau
      publishedAt: `${publishAt.slice(0, 10) || post.publishLocal.slice(0, 10)}T12:00:00Z`,
    };
  }, [lateTitle, lateBody, lateSignature, lateArticle, emojis, topic, template, imageUrl, author, publishAt, post.publishLocal]);

  const tabs = [
    { key: "nachricht", label: "Nachricht" },
    { key: "artikel", label: "Artikel", count: article.blocks.length || undefined },
    { key: "gestaltung", label: "Gestaltung" },
    { key: "termin", label: "Veröffentlichen" },
  ] satisfies { key: Tab; label: string; count?: number }[];

  return (
    <form
      {...form}
      noValidate
      onFocusCapture={(e) => {
        const el = e.target as HTMLElement;
        if (el.matches("[data-rich]")) lastField.current = el as HTMLInputElement;
      }}
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_25rem]"
    >
      <input type="hidden" name="id" value={post.id} />
      <input type="hidden" name="image_url" value={imageUrl} />
      <input type="hidden" name="article" value={JSON.stringify(article)} />

      <div className="flex min-w-0 flex-col gap-5">
        <div className="dash-card">
          <div className="flex flex-col gap-4 p-5">
            <div>
              <label htmlFor="title" className="dash-label">Titel</label>
              <input
                id="title"
                name="title"
                data-rich
                maxLength={600}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder=":tools: STATUS-UPDATE: STÖRUNG BEHOBEN"
                className="dash-input !h-12 !text-[1.0625rem]"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
              <div>
                <label htmlFor="topic" className="dash-label">Thema</label>
                <select
                  id="topic"
                  name="topic"
                  value={topic}
                  onChange={(e) => {
                    setTopic(e.target.value);
                    setTplId("");
                  }}
                  className="dash-input"
                >
                  {TOPICS.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="template" className="dash-label">Art</label>
                <select id="template" name="template" value={template} onChange={(e) => setTemplate(e.target.value)} className="dash-input">
                  {TEMPLATES.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
                </select>
              </div>
              <button type="button" onClick={() => setPicker(!picker)} aria-expanded={picker} className="dash-btn-quiet">
                {picker ? "Emojis schliessen" : "Emojis"}
              </button>
            </div>
            {picker && (
              <div>
                <EmojiPicker emojis={emojis} onInsert={insert} />
                <p className="dash-help mt-2">Landet dort, wo du zuletzt geschrieben hast. Kürzel wie :tools: werden beim Speichern umgewandelt.</p>
              </div>
            )}
          </div>
          <div className="border-t border-line px-5"><FilterTabs label="Bereich" options={tabs} value={tab} onChange={setTab} /></div>
        </div>

        {/* Alle Bereiche bleiben im Formular, sichtbar ist nur einer */}
        <div hidden={tab !== "nachricht"} className={tab === "nachricht" ? "flex flex-col gap-5" : undefined}>
          <Panel title="Nachricht" help="Geht so nach Discord">
            <div>
              <label htmlFor="tpl" className="dash-label">Vorlage für {t.label}</label>
              <div className="flex flex-wrap gap-2">
                <select id="tpl" value={tplId} onChange={(e) => setTplId(e.target.value)} className="dash-input max-w-[22rem] flex-1">
                  <option value="">Vorlage wählen…</option>
                  {available.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
                </select>
                <button type="button" onClick={loadTemplate} disabled={!tplId} className="dash-btn-quiet">Vorlage laden</button>
              </div>
              <p className="dash-help mt-1">Setzt Titel und Text. Eckige Klammern sind Platzhalter zum Überschreiben.</p>
            </div>
            <div
              onPaste={(e) => {
                const file = pastedImage(e);
                if (!file) return;
                e.preventDefault();
                onBusy(1);
                uploadNewsImage(file)
                  .then(setImageUrl)
                  .catch((err: Error) => window.alert(err.message))
                  .finally(() => onBusy(-1));
              }}
            >
              <RichArea
                id="body"
                name="body"
                label="Text"
                rows={12}
                max={8000}
                value={body}
                onChange={setBody}
                placeholder="Geschätzte User, …"
                count={
                  <p className="dash-help mt-1 flex flex-wrap justify-between gap-x-4">
                    <span>Die Überschrift mit Rollen-Ping setzt der Bot selbst.</span>
                    <span className={`nums ${bodyLength > 4000 ? "text-danger" : ""}`}>{bodyLength} / 4000</span>
                  </p>
                }
              />
            </div>
            <ImageField label="Bild" value={imageUrl} onChange={setImageUrl} onBusy={onBusy} help="Für Discord. Auf der Webseite dient es als Titelbild, solange du dort kein eigenes setzt. Höchstens 8 MB." />
          </Panel>
          <Panel title="Signatur und Format">
            <div>
              <label htmlFor="signature" className="dash-label">Signatur</label>
              <div className="flex flex-wrap gap-2">
                <input
                  id="signature"
                  name="signature"
                  data-rich={canEditSignature || undefined}
                  maxLength={160}
                  value={signature}
                  readOnly={!canEditSignature}
                  onChange={(e) => setSignature(e.target.value)}
                  placeholder="Leer lassen für keine Signatur"
                  className={`dash-input max-w-[18rem] flex-1 ${canEditSignature ? "" : "cursor-not-allowed opacity-70"}`}
                />
                {canEditSignature && (
                  <button type="button" onClick={() => { setSignature(defaultSignature); touch(); }} className="dash-btn-quiet">Standard</button>
                )}
              </div>
              <p className="dash-help mt-1">
                {canEditSignature
                  ? "Standard bist du: Joel als Sakuto mit 🪽, alle anderen mit 🔥. Nur du darfst die Signatur ändern."
                  : "Deine Signatur wird automatisch gesetzt und kann nur von der Leitung geändert werden."}
              </p>
            </div>
            <Check name="use_embed" checked={useEmbed} onChange={(e) => setUseEmbed(e.target.checked)}>
              Als Embed senden
              <span className="dash-help mt-0.5 block">Standard ist eine normale Nachricht. Ein Embed hat einen farbigen Rand und eigene Darstellung.</span>
            </Check>
          </Panel>
        </div>

        <div hidden={tab !== "artikel"}>
          <BlockEditor blocks={article.blocks} setBlocks={setBlocks} message={body} projects={options} onBusy={onBusy} />
        </div>

        <div hidden={tab !== "gestaltung"}>
          <DesignPanel article={article} setArticle={setArticle} fallbackCover={imageUrl} topicAccent={t.accent} topicLabel={t.label} onBusy={onBusy} />
        </div>

        <div hidden={tab !== "termin"}>
          <Panel title="Veröffentlichen">
            <Check name="published" defaultChecked={post.published}>
              Veröffentlichen
              <span className="dash-help mt-0.5 block">Ohne Häkchen bleibt der Beitrag ein Entwurf, den nur das Team sieht.</span>
            </Check>
            <div className="max-w-[16rem]">
              <label htmlFor="publish_at" className="dash-label">Zeitpunkt</label>
              <input id="publish_at" name="publish_at" type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} className="dash-input nums" />
            </div>
            <p className="dash-help max-w-[34rem]">
              Schweizer Zeit. Liegt er in der Zukunft, ist der Beitrag geplant. Der Bot prüft jede Minute und postet danach
              in Discord, meist innerhalb von 1 bis 2 Minuten. Sofort geht es mit <code>/newssync</code> in Discord.
            </p>
          </Panel>
        </div>

        <SaveBar state={state} pending={pending} dirty={dirty} disabled={uploads > 0} label={uploads > 0 ? "Bild lädt…" : "Speichern"} />
      </div>

      <aside aria-label="Vorschau" className="min-w-0 xl:sticky xl:top-6">
        <div className="mb-3"><FilterTabs label="Vorschau wählen" options={[{ key: "web", label: "Webseite" }, { key: "discord", label: "Discord" }]} value={view} onChange={setView} /></div>
        {view === "web" ? (
          <WebsitePreview post={preview} projects={projects} art={arts[topic]} />
        ) : (
          <Preview topic={topic} title={lateTitle} body={lateBody} signature={lateSignature} imageUrl={imageUrl} useEmbed={useEmbed} emojis={emojis} />
        )}
      </aside>
    </form>
  );
}

// Genau die Nachricht, die der Bot postet, mit denselben Umwandlungen wie beim Speichern.
const Preview = memo(function Preview({
  topic,
  title,
  body,
  signature,
  imageUrl,
  useEmbed,
  emojis,
}: {
  topic: string;
  title: string;
  body: string;
  signature: string;
  imageUrl: string;
  useEmbed: boolean;
  emojis: CustomEmoji[];
}) {
  const t = topicOf(topic);
  const pTitle = convertShortcodes(title, emojis);
  const pBody = convertShortcodes(body, emojis);
  const pSig = convertShortcodes(signature, emojis);
  const message = composeMessage({ topic, title: pTitle, body: pBody, signature: pSig });
  const parts = Math.max(1, Math.ceil(message.length / 1900));

  return (
      <div>
        <p className="dash-help mb-3 flex justify-between gap-4">
          <span>So postet es der Bot</span>
          <span className="nums">{message.length} Zeichen{parts > 1 ? `, ca. ${parts} Nachrichten` : ""}</span>
        </p>
        <div className="max-h-[75svh] overflow-y-auto rounded-[var(--radius)] bg-[#313338] p-4 text-[0.9375rem] leading-[1.4] text-[#dbdee1]">
          {useEmbed ? (
            <>
              <p className="mb-2">
                <span className="rounded-[3px] bg-[#3c4270] px-0.5 text-[#c9cdfb]">@{t.label}</span>
              </p>
              <div className="overflow-hidden rounded-[4px] border-l-4 bg-[#2b2d31] p-3" style={{ borderLeftColor: t.accent }}>
                <p className="text-xs font-semibold text-[#dbdee1]">{t.label}</p>
                <p className="mt-1 font-semibold text-white"><Inline text={pTitle || "Titel"} variant="discord" /></p>
                <div className="text-[0.8125rem]">
                  {(pBody || pSig) && (
                    <Markdown
                      text={[pBody.trim(), pSig.trim() ? `Cheers,\n**${pSig.trim()}**` : ""].filter(Boolean).join("\n\n")}
                      variant="discord"
                      mentions={MENTIONS}
                    />
                  )}
                </div>
                {/^https:\/\//i.test(imageUrl) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt="" className="mt-2.5 max-h-56 w-full rounded-[4px] object-cover" />
                )}
                <p className="mt-2 text-[0.6875rem] text-[#949ba4]">aracle.ch/news</p>
              </div>
            </>
          ) : (
            <>
              <Markdown text={message} variant="discord" mentions={MENTIONS} />
              {/^https:\/\//i.test(imageUrl) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="" className="mt-2 max-h-72 max-w-full rounded-[8px] object-contain" />
              )}
            </>
          )}
        </div>
        {parts > 1 && !useEmbed && (
          <p className="dash-help mt-2">Lange Beiträge verteilt der Bot sauber auf mehrere Nachrichten, Code-Blöcke bleiben intakt.</p>
        )}
      </div>
  );
});
