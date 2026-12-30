import { notFound } from "next/navigation";
import Contours from "@/components/alpine/Contours";
import MemberProfile from "@/components/team/MemberProfile";
import { profileTiles } from "@/components/team/profileTiles";
import { getProjects } from "@/lib/projects";
import { sampleMember } from "./sample";

// Vorschau der Teamprofile mit einer erfundenen Person, nur lokal: /dev/profil?art=1 bis 3
export const dynamic = "force-dynamic";
export const metadata = { title: "Vorschau Profil", robots: { index: false, follow: false } };

export default async function ProfilePreviewPage({ searchParams }: { searchParams: Promise<{ art?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const projects = await getProjects();
  const m = sampleMember(projects, Number((await searchParams).art) || 1);
  return (
    <div className="pt-14 md:pt-16">
      <MemberProfile m={m} tiles={profileTiles(projects)} lines={<Contours label={false} />} top={<span>Team / {m.name}</span>} />
    </div>
  );
}
