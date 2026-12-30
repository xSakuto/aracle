import { Poppins, Silkscreen } from "next/font/google";

// Schriften der Projektwelten. next/font lädt sie beim Bauen herunter und liefert sie
// vom eigenen Server aus, der Browser fragt nie bei Google an (siehe Datenschutz).
export const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "800"], variable: "--font-poppins", display: "swap" });
export const silkscreen = Silkscreen({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-silkscreen", display: "swap" });
