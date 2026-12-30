"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Scrollgesteuerte Bewegungen der Seite. Das Scrollen selbst bleibt dem Browser überlassen:
// kein Nachgleiten, die Seite steht, sobald das Mausrad steht.
export default function Choreo() {
  const pathname = usePathname();

  // Pro Seite die Bewegungen aufbauen
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const splits: SplitText[] = [];

    const ctx = gsap.context(() => {
      // Titel: Zeichen fahren aus ihrer Zeile hoch
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        if (reduce) return;
        const split = SplitText.create(el, { type: "lines,words,chars", linesClass: "split-line", aria: "auto" });
        splits.push(split);
        const immediate = el.dataset.split === "load";
        gsap.from(split.chars, {
          yPercent: 115,
          rotate: 6,
          duration: 1.1,
          ease: "expo.out",
          stagger: { each: 0.022 },
          delay: immediate ? 0.15 : 0,
          scrollTrigger: immediate ? undefined : { trigger: el, start: "top 85%", once: true },
        });
      });

      // Fliesstext, der Wort für Wort beim Scrollen aufleuchtet
      gsap.utils.toArray<HTMLElement>("[data-scrub-words]").forEach((el) => {
        if (reduce) return;
        const split = SplitText.create(el, { type: "words", wordsClass: "scrub-word", aria: "auto" });
        splits.push(split);
        gsap.to(split.words, {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 45%", scrub: true },
        });
      });

      // Parallaxe
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        if (reduce) return;
        const amt = parseFloat(el.dataset.parallax || "0.15");
        gsap.fromTo(
          el,
          { yPercent: -amt * 100 },
          {
            yPercent: amt * 100,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      // Bilder öffnen sich von unten
      gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
        if (reduce) return;
        gsap.fromTo(
          el,
          { clipPath: "inset(18% 8% 18% 8% round 28px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 90%", end: "top 25%", scrub: true },
          },
        );
      });

      // Die Hauptfarbe flutet den Abschnitt von der Mitte aus
      gsap.utils.toArray<HTMLElement>("[data-flood]").forEach((el) => {
        const bg = el.querySelector<HTMLElement>("[data-flood-bg]");
        if (!bg) return;
        if (reduce) {
          gsap.set(bg, { clipPath: "circle(150% at 50% 50%)" });
          return;
        }
        gsap.fromTo(
          bg,
          { clipPath: "circle(0% at 50% 30%)" },
          {
            clipPath: "circle(150% at 50% 30%)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 85%", end: "top 5%", scrub: true },
          },
        );
      });

      // Laufband, das mit der Scrollgeschwindigkeit anzieht
      gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((el) => {
        const tracks = el.querySelectorAll<HTMLElement>(".marquee-track");
        if (!tracks.length || reduce) return;
        const reverse = el.dataset.marquee === "reverse";
        const loop = gsap.fromTo(
          tracks,
          { xPercent: reverse ? -100 : 0 },
          { xPercent: reverse ? 0 : -100, duration: 24, ease: "none", repeat: -1 },
        );
        ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const v = Math.min(Math.abs(self.getVelocity()) / 400, 5);
            gsap.to(loop, { timeScale: 1 + v, duration: 0.3, overwrite: true });
            gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3 });
          },
        });
      });

      // Zahlen zählen hoch
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = parseFloat(el.dataset.count || "0");
        // Tausender wie im HTML vom Server (846'451)
        const show = (n: number) => n.toLocaleString("de-CH");
        if (reduce) {
          el.textContent = show(end);
          return;
        }
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
          onUpdate: () => (el.textContent = show(Math.round(obj.v))),
        });
      });
    });

    // Nach Schriftladen neu messen
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);

    return () => {
      window.clearTimeout(t);
      ctx.revert();
      splits.forEach((s) => s.revert());
    };
  }, [pathname]);

  return null;
}
