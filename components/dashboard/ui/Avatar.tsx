import Image from "next/image";
import { initials } from "@/lib/initials";

// Kleines rundes Bild für Listen. Ohne Foto die Initialen in der Profilfarbe.
// Bewusst nicht <Portrait>: das bringt für jede Person die Panorama-Zeichnung samt Daten mit.
export default function Avatar({ name, photo, accent, size = 36 }: { name: string; photo?: string | null; accent: string; size?: number }) {
  const box = { width: size, height: size };
  if (!photo) {
    return (
      <span
        aria-hidden
        className="grid shrink-0 place-items-center rounded-full font-medium leading-none"
        style={{
          ...box,
          fontSize: Math.round(size * 0.36),
          background: `color-mix(in oklab, ${accent} 16%, var(--color-surface))`,
          color: `color-mix(in oklab, ${accent} 60%, var(--color-ink))`,
        }}
      >
        {initials(name)}
      </span>
    );
  }
  // Eigene Bilder liefert Next in passender Grösse. Hochgeladene liegen bei Supabase,
  // dafür fehlt die Freigabe in next.config, deshalb dort das Original.
  if (photo.startsWith("/")) {
    return <Image src={photo} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover object-top" style={box} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo} alt="" width={size} height={size} loading="lazy" decoding="async" className="shrink-0 rounded-full object-cover object-top" style={box} />
  );
}
