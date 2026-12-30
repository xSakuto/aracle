"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import NavLink from "@/components/dashboard/shell/NavLink";
import Icon from "@/components/dashboard/ui/Icon";

// Rahmen des Team-Bereichs. Enthält selbst keine Daten und steht deshalb sofort:
// Navigation, Konto und Schnellsuche kommen als fertige Teile herein und dürfen nachladen.

interface ShellState {
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  closeMenu: () => void;
}

const ShellContext = createContext<ShellState>({ searchOpen: false, openSearch: () => {}, closeSearch: () => {}, closeMenu: () => {} });
export const useShell = () => useContext(ShellContext);

const SearchIcon = () => (
  <svg viewBox="0 0 20 20" className="h-[1.125rem] w-[1.125rem]" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
    <circle cx="9" cy="9" r="5.25" />
    <path d="m13 13 3.5 3.5" />
  </svg>
);

const Wordmark = () => (
  <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/Brand_assets/logo/aracle-mark-white.png" alt="" width={22} height={22} className="h-[1.375rem] w-[1.375rem] bg-transparent object-contain" />
    <span className="font-display text-lg font-bold tracking-[-0.03em]">Aracle</span>
    <span className="text-muted">Team</span>
  </>
);

export default function Shell({
  nav,
  account,
  search,
  children,
}: {
  nav: ReactNode;
  account: ReactNode;
  search: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mac, setMac] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setMenu(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const openSearch = useCallback(() => {
    setMenu(false);
    setSearchOpen(true);
  }, []);

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenu(false);
        setSearchOpen((v) => !v);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  // Offene Schublade: Fokus hinein, Escape schliesst, der Rest der Seite ist solange gesperrt.
  // Wird das Fenster breit, steht die Leiste ohnehin fest und die Sperre muss weg.
  useEffect(() => {
    if (!menu) return;
    const button = menuButton.current;
    const wide = matchMedia("(min-width: 1024px)");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    const onWide = () => wide.matches && setMenu(false);
    const overflow = document.documentElement.style.overflow;
    closeButton.current?.focus();
    document.documentElement.style.overflow = "hidden";
    addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.documentElement.style.overflow = overflow;
      removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      // Hier ist die Sperre (inert) schon weg, der Knopf nimmt den Fokus wieder an
      button?.focus({ preventScroll: true });
    };
  }, [menu]);

  const ctx = useMemo(() => ({ searchOpen, openSearch, closeSearch, closeMenu }), [searchOpen, openSearch, closeSearch, closeMenu]);

  return (
    <ShellContext.Provider value={ctx}>
      <div className="dash dash-frame">
        <aside id="team-menue" className="dash-side" data-open={menu}>
          <div className="flex h-16 shrink-0 items-center justify-between pl-6 pr-3">
            <NavLink href="/dashboard" plain className="flex items-center gap-2.5 transition-opacity hover:opacity-80 active:opacity-60">
              <Wordmark />
            </NavLink>
            <button ref={closeButton} type="button" onClick={closeMenu} aria-label="Menü schliessen" className="dash-icon-btn lg:hidden">
              <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
          </div>

          <div className="px-3">
            <button
              type="button"
              onClick={openSearch}
              aria-haspopup="dialog"
              className="flex h-10 w-full items-center gap-3 rounded-[var(--radius)] border border-line bg-bg px-3 text-sm text-muted transition-colors hover:border-[#484846] hover:text-ink active:opacity-70 lg:h-9"
            >
              <SearchIcon />
              <span className="flex-1 text-left">Suchen</span>
              <kbd className="dash-kbd hidden lg:inline-block">{mac ? "⌘ K" : "Strg K"}</kbd>
            </button>
          </div>

          <nav aria-label="Team-Bereich" className="mt-6 flex-1">{nav}</nav>
          {/* Voller Seitenwechsel: die Website bringt ihr eigenes Gerüst mit */}
          <a href="/" className="dash-nav-link mb-3 mt-8 shrink-0">
            <Icon name="external" />
            Website ansehen
          </a>
          <div className="border-t border-line py-3">{account}</div>
        </aside>

        <div className="dash-veil" data-open={menu} onClick={closeMenu} aria-hidden />

        <div className="min-w-0" inert={menu}>
          <div className="sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-line bg-bg px-2 lg:hidden">
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenu(true)}
              aria-expanded={menu}
              aria-controls="team-menue"
              aria-label="Menü öffnen"
              className="dash-icon-btn text-ink"
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
                <path d="M3 7h14M3 13h14" />
              </svg>
            </button>
            <NavLink href="/dashboard" plain className="flex flex-1 items-center gap-2.5 active:opacity-60">
              <Wordmark />
            </NavLink>
            <button type="button" onClick={openSearch} aria-haspopup="dialog" aria-label="Suchen" className="dash-icon-btn text-ink">
              <SearchIcon />
            </button>
          </div>

          <main id="inhalt" tabIndex={-1} className="mx-auto w-full max-w-[88rem] px-4 pb-24 pt-7 outline-none sm:px-6 lg:px-10 lg:pt-9">
            {children}
          </main>
        </div>
      </div>
      {search}
    </ShellContext.Provider>
  );
}
