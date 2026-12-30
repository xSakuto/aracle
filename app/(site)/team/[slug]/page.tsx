import Link from "next/link";
import { notFound } from "next/navigation";
import Contours from "@/components/alpine/Contours";
import MemberProfile from "@/components/team/MemberProfile";
import { profileTiles } from "@/components/team/profileTiles";
import { team as staticTeam } from "@/data/team";
import { getActivity } from "@/lib/profile";
import { getProjects } from "@/lib/projects";
import { getMemberExtras, getTeam } from "@/lib/team";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

export function generateStaticParams() {
  return staticTeam.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = (await getTeam()).find((x) => x.slug === slug);
  if (!m) return { title: "Team" };
  return {
    title: `${m.name}, ${m.role}`,
    description: m.bio || `${m.name} ist ${m.role} bei Aracle.`,
    alternates: { canonical: `/team/${m.slug}` },
    openGraph: { title: `${m.name} · Aracle`, description: m.bio, url: `/team/${m.slug}`, type: "profile" },
  };
}

// Profil einer Person aus dem Team. Gestaltet wird es von der Person selbst unter /dashboard/profil.
export default async function MemberPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [team, projects, extras] = await Promise.all([getTeam(), getProjects(), getMemberExtras(slug)]);
  const m = team.find((x) => x.slug === slug);
  if (!m) notFound();

  const { activity, news, updates } = await getActivity(m.id, projects);
  const memberProjects = m.projects.flatMap((x) => {
    const p = projects.find((q) => q.slug === x.slug);
    return p ? [{ slug: x.slug, title: p.title, role: x.role }] : [];
  });

  const listed = team.filter((x) => x.listed);
  const i = listed.findIndex((x) => x.slug === m.slug);
  const prev = i >= 0 && listed.length > 1 ? listed[(i - 1 + listed.length) % listed.length] : null;
  const next = i >= 0 && listed.length > 1 ? listed[(i + 1) % listed.length] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/team/${m.slug}`,
    url: `${SITE_URL}/team/${m.slug}`,
    mainEntity: {
      "@type": "Person",
      name: m.name,
      jobTitle: m.role,
      description: m.bio,
      ...(m.photo ? { image: m.photo.startsWith("http") ? m.photo : `${SITE_URL}${m.photo}` } : {}),
      worksFor: { "@id": `${SITE_URL}/#org` },
      sameAs: m.socials.map((s) => s.url),
    },
  };

  return (
    <div className="pb-[var(--section)] pt-14 md:pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <MemberProfile
        m={{ ...m, ...extras, projects: memberProjects, news, updates, activity }}
        tiles={profileTiles(projects.filter((p) => memberProjects.some((x) => x.slug === p.slug)))}
        lines={<Contours label={false} />}
        top={
          <nav aria-label="Brotkrumen">
            <Link href="/team" className="transition-colors hover:text-ink active:opacity-70">Team</Link>
            <span aria-hidden className="mx-2">/</span>
            <span>{m.name}</span>
          </nav>
        }
      />

      {prev && next && (
        <nav aria-label="Weitere Profile" className="wrap mt-8 grid border-t border-line sm:grid-cols-2">
          {[
            { q: prev, dir: "Vorherige Person", arrow: "←" },
            { q: next, dir: "Nächste Person", arrow: "→" },
          ].map(({ q, dir, arrow }, k) => (
            <Link
              key={dir}
              href={`/team/${q.slug}`}
              className={`seg-host group relative flex items-baseline gap-6 pb-2 pt-6 ${k === 1 ? "justify-end text-right sm:border-l sm:border-line sm:pl-6" : "sm:pr-6"}`}
            >
              <span aria-hidden className="seg seg-top" />
              {k === 0 && <span aria-hidden className="text-[1.75rem] transition-transform duration-500 group-hover:-translate-x-1.5">{arrow}</span>}
              <span>
                <span className="small block text-muted">{dir}</span>
                <span className="head mt-2 block transition-colors group-hover:text-aqua">{q.name}</span>
              </span>
              {k === 1 && <span aria-hidden className="text-[1.75rem] transition-transform duration-500 group-hover:translate-x-1.5">{arrow}</span>}
            </Link>
          ))}
        </nav>
      )}
      <p className="wrap mt-8">
        <Link href="/team" className="link-under">Ganzes Team</Link>
      </p>
    </div>
  );
}
