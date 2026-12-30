import InquiryBoard, { type Assignee, type InquiryEvent, type InquiryRow } from "@/components/dashboard/InquiryBoard";
import { Empty, PageHead, Problem } from "@/components/dashboard/ui/Page";
import { requirePermission } from "@/lib/session";
import { HEAD } from "./head";

export const metadata = { title: HEAD.title };

type Person = { id: string; name: string; photo_url: string | null; accent: string; is_admin: boolean; permissions: string[] | null };

export default async function InquiriesPage() {
  const { supabase } = await requirePermission("anfragen");
  const [{ data, error }, { data: people }, { data: events }] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id, created_at, name, email, company, project_type, description, budget, status, assigned_to, note")
      .order("created_at", { ascending: false })
      .limit(300),
    supabase
      .from("profiles")
      .select("id, name, photo_url, accent, is_admin, permissions")
      .order("is_lead", { ascending: false })
      .order("sort"),
    supabase
      .from("inquiry_events")
      .select("inquiry_id, actor_name, action, detail, created_at")
      .order("created_at", { ascending: false })
      .limit(1000),
  ]);

  const rows = (data ?? []) as InquiryRow[];
  const assignees: Assignee[] = ((people ?? []) as Person[])
    .filter((p) => p.is_admin || (p.permissions ?? []).includes("anfragen"))
    .map((p) => ({ id: p.id, name: p.name, photo: p.photo_url, accent: p.accent }));

  return (
    <>
      <PageHead {...HEAD} />
      {error ? (
        <Problem title="Anfragen konnten nicht geladen werden">{error.message}</Problem>
      ) : rows.length === 0 ? (
        <Empty title="Noch keine Anfragen">Sobald jemand das Formular auf /kontakt absendet, erscheint die Anfrage hier.</Empty>
      ) : (
        <InquiryBoard rows={rows} assignees={assignees} events={(events ?? []) as InquiryEvent[]} />
      )}
    </>
  );
}
