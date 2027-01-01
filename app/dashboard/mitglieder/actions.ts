"use server";

import { revalidatePath } from "next/cache";
import { botFetch } from "@/lib/bot-api";
import { parseChanges, type RightsChange } from "@/lib/rechte";
import { requireAdmin } from "@/lib/session";

export type SaveResult = { ok: true } | { ok: false; message: string };

export async function saveRights(input: RightsChange[]): Promise<SaveResult> {
  const { user } = await requireAdmin();
  const changes = parseChanges(input);
  if (!changes) return { ok: false, message: "Die Angaben sind ungültig. Lade die Seite neu." };
  try {
    await botFetch("/api/site/rights", { method: "POST", body: { changes }, user: user.email ?? user.id });
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Speichern hat nicht geklappt." };
  }
  revalidatePath("/dashboard/mitglieder");
  return { ok: true };
}
