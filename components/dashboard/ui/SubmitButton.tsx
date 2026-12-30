"use client";

import { useFormStatus } from "react-dom";

// Absende-Knopf für einfache Formulare: sperrt sich und zeigt sofort, dass etwas läuft.
// Mit `confirm` fragt er vorher nach, für Aktionen, die sich nicht rückgängig machen lassen.
export default function SubmitButton({
  children,
  busy = "Moment…",
  confirm,
  className = "dash-btn-quiet",
  name,
  value,
  label,
}: {
  children: React.ReactNode;
  busy?: React.ReactNode;
  confirm?: string;
  className?: string;
  name?: string;
  value?: string;
  /** Für Knöpfe, die nur ein Icon zeigen */
  label?: string;
}) {
  const { pending, data } = useFormStatus();
  // Bei mehreren Knöpfen im selben Formular meldet sich nur der gedrückte
  const mine = pending && (!name || data?.get(name) === value);
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      aria-label={label}
      title={label}
      className={className}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {mine ? busy : children}
    </button>
  );
}
