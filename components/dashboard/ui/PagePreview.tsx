"use client";

import { useRef, useState, type ReactNode } from "react";
import { FilterTabs } from "@/components/dashboard/ui/ListTools";

// Die echte Seite, live beim Bearbeiten. Schmal zeigt sie sich wie auf dem Handy, das grosse
// Fenster zeigt sie wie am Computer. inert: hier wird nur geschaut, nicht geklickt.
export default function PagePreview({ children, className = "max-h-[calc(100svh-11rem)]" }: { children: ReactNode; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<"gross" | "handy">("gross");

  return (
    <>
      <div className={`overflow-y-auto overscroll-contain rounded-[10px] border border-line ${className}`} tabIndex={0} aria-label="Vorschau">
        <div inert>{children}</div>
      </div>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
        className="dash-btn-quiet mt-3 w-full"
      >
        Gross ansehen
      </button>
      <dialog ref={dialog} onClose={() => setOpen(false)} aria-label="Grosse Vorschau" className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-bg text-ink">
        {open && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5">
              <FilterTabs label="Grösse" options={[{ key: "gross", label: "Computer" }, { key: "handy", label: "Handy" }]} value={size} onChange={setSize} />
              <button type="button" onClick={() => dialog.current?.close()} className="dash-btn-quiet">Schliessen</button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto" tabIndex={0} aria-label="Vorschau">
              <div inert className={size === "handy" ? "mx-auto w-[390px] max-w-full border-x border-line" : ""}>{children}</div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
