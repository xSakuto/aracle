"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";
import { PageHead } from "@/components/dashboard/ui/Page";

// Fängt unerwartete Fehler einer Seite ab. Der Rahmen mit der Navigation bleibt stehen.
export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert">
      <PageHead title="Hier ging etwas schief" help="Deine Daten sind davon nicht betroffen. Meistens hilft es, die Seite neu zu laden." />
      <button
        type="button"
        className="dash-btn"
        onClick={() =>
          startTransition(() => {
            router.refresh();
            reset();
          })
        }
      >
        Nochmal versuchen
      </button>
      {error.digest && <p className="dash-help mt-6">Fehlernummer für Joel: {error.digest}</p>}
    </div>
  );
}
