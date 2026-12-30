"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/session";
import type { FullProfile } from "@/lib/session";

type Client = Awaited<ReturnType<typeof requirePermission>>["supabase"];
/** Leer bei Erfolg, sonst ein Satz für die Anzeige */
export type InquiryResult = { error?: string };

// Als Layout, damit auch der Zähler in der Navigation stimmt.
function refresh() {
  revalidatePath("/dashboard", "layout");
}

async function change(supabase: Client, id: string, fields: Record<string, unknown>): Promise<InquiryResult> {
  const { data, error } = await supabase.from("inquiries").update(fields).eq("id", id).select("id");
  if (error) return { error: `Nicht gespeichert: ${error.message}` };
  if (!data.length) return { error: "Nicht gespeichert. Die Anfrage gibt es nicht mehr, oder dir fehlt das Recht dazu." };
  return {};
}

async function logEvent(
  supabase: Client,
  me: FullProfile,
  inquiryId: string,
  action: "zugewiesen" | "in_inbox" | "archiviert" | "wiederhergestellt" | "notiz",
  detail = "",
) {
  await supabase.from("inquiry_events").insert({ inquiry_id: inquiryId, actor_id: me.id, actor_name: me.name, action, detail });
}

// Auf eine Person ziehen: weist zu und schiebt die Anfrage in "In Bearbeitung".
export async function assignInquiry(id: string, assignedTo: string): Promise<InquiryResult> {
  const { supabase, me } = await requirePermission("anfragen");
  if (!id || !assignedTo) return { error: "Angaben fehlen." };
  const [res, { data: person }] = await Promise.all([
    change(supabase, id, { assigned_to: assignedTo, status: "in_bearbeitung" }),
    supabase.from("profiles").select("name").eq("id", assignedTo).maybeSingle(),
  ]);
  if (res.error) return res;
  await logEvent(supabase, me, id, "zugewiesen", person?.name ?? "");
  refresh();
  return {};
}

// Zurück in die Inbox: niemandem zugewiesen, wieder "neu".
export async function unassignInquiry(id: string): Promise<InquiryResult> {
  const { supabase, me } = await requirePermission("anfragen");
  if (!id) return { error: "Angaben fehlen." };
  const res = await change(supabase, id, { assigned_to: null, status: "neu" });
  if (res.error) return res;
  await logEvent(supabase, me, id, "in_inbox");
  refresh();
  return {};
}

export async function archiveInquiry(id: string): Promise<InquiryResult> {
  const { supabase, me } = await requirePermission("anfragen");
  if (!id) return { error: "Angaben fehlen." };
  const res = await change(supabase, id, { status: "archiviert" });
  if (res.error) return res;
  await logEvent(supabase, me, id, "archiviert");
  refresh();
  return {};
}

// Aus dem Archiv zurück: mit Zuweisung in Bearbeitung, sonst in die Inbox.
export async function restoreInquiry(id: string, hadAssignee: boolean): Promise<InquiryResult> {
  const { supabase, me } = await requirePermission("anfragen");
  if (!id) return { error: "Angaben fehlen." };
  const res = await change(supabase, id, { status: hadAssignee ? "in_bearbeitung" : "neu" });
  if (res.error) return res;
  await logEvent(supabase, me, id, "wiederhergestellt");
  refresh();
  return {};
}

export async function updateInquiryNote(id: string, note: string): Promise<InquiryResult> {
  const { supabase, me } = await requirePermission("anfragen");
  if (!id) return { error: "Angaben fehlen." };
  const res = await change(supabase, id, { note: note.slice(0, 2000) });
  if (res.error) return res;
  await logEvent(supabase, me, id, "notiz");
  refresh();
  return {};
}
