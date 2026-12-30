import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { Problem } from "@/components/dashboard/ui/Page";
import { supabaseConfigured } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/server";
import "../dashboard/dashboard.css";

export const metadata = {
  title: "Team-Login",
  robots: { index: false, follow: false },
};

// Eigenes Gerüst ohne Navigation und Footer der Website: die Seite hat genau eine Aufgabe.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ weiter?: string; fehler?: string }>;
}) {
  const { weiter, fehler } = await searchParams;
  const next = weiter?.startsWith("/dashboard") ? weiter : "/dashboard";
  const loginError = fehler === "link" || fehler === "discord" ? fehler : undefined;

  if (supabaseConfigured) {
    const supabase = await createSessionClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) redirect(next);
  }

  return (
    <div className="dash grid min-h-svh lg:grid-cols-[minmax(30rem,5fr)_7fr]">
      <div className="flex flex-col px-6 py-6 sm:px-12 lg:px-16 lg:py-10">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="flex min-h-11 items-center gap-2.5 transition-opacity hover:opacity-80 active:opacity-60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/Brand_assets/logo/aracle-mark-white.png" alt="" width={24} height={24} className="h-6 w-6 bg-transparent object-contain" />
            <span className="font-display text-xl font-bold tracking-[-0.03em]">Aracle</span>
          </Link>
          <Link href="/" className="dash-link inline-flex min-h-11 items-center text-sm">Zur Website</Link>
        </header>

        <main id="inhalt" className="my-auto w-full max-w-[25rem] py-14">
          <h1 className="font-display text-[clamp(2.25rem,1.8rem+1.6vw,3rem)] font-bold leading-none tracking-[-0.035em]">Team-Login</h1>
          <p className="mt-4 text-muted">Für alle im Aracle-Team. Ein Passwort brauchst du nicht.</p>
          <div className="mt-10">
            {supabaseConfigured ? (
              <LoginForm next={next} fehler={loginError} />
            ) : (
              <Problem title="Login noch nicht eingerichtet">Es fehlen die Supabase-Zugangsdaten in den Umgebungsvariablen.</Problem>
            )}
          </div>
        </main>

        <p className="text-sm text-muted">Kein Zugang? Frag Joel, er trägt deine Adresse ein.</p>
      </div>

      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/images/hero/kloentalersee-2560.webp" alt="" fill priority sizes="58vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-[#1b1b1c] opacity-40 mix-blend-multiply" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
      </div>
    </div>
  );
}
