"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

type Slide = { src: string; alt: string; caption: string; fit: "cover" | "contain"; pos?: string };

const SLIDES: Slide[] = [
  { src: "/hero.jpg", alt: "Containers, trucks and cranes at a cargo port", caption: "Training for the trade", fit: "cover" },
  { src: "/hero/graduation-1.jpg", alt: "Manchilui graduates in gowns with the Director and staff", caption: "Our graduates", fit: "contain" },
  { src: "/hero/students-1.jpg", alt: "Manchilui students and a lecturer on the campus steps", caption: "Life at Manchilui", fit: "cover", pos: "50% 30%" },
  { src: "/hero/graduation-2.jpg", alt: "Graduates celebrating with their caps in the air", caption: "Graduation day", fit: "contain" },
  { src: "/hero/students-2.jpg", alt: "Smiling Manchilui students on the campus steps", caption: "Our students", fit: "cover", pos: "50% 25%" },
];

const EVERY = 5000;

/** Home hero: photos that cross-fade and drift slowly. Pauses on hover; still for users who prefer less motion. */
export default function HeroVisual() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % SLIDES.length), EVERY);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div className="anim-r" style={{ minWidth: 0 }}>
    <div className="hero-visual hero-slides" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {SLIDES.map((s, n) => (
        <div key={s.src} className={`hs ${n === i ? "on" : ""}`} aria-hidden={n !== i}>
          {s.fit === "contain" && <Image src={s.src} alt="" fill sizes="(max-width: 860px) 100vw, 50vw" className="hs-blur" />}
          <Image
            src={s.src}
            alt={s.alt}
            fill
            sizes="(max-width: 860px) 100vw, 50vw"
            priority={n === 0}
            className="hs-img"
            style={{ objectFit: s.fit, objectPosition: s.pos ?? "50% 50%" }}
          />
        </div>
      ))}
      <div className="hs-caption">{SLIDES[i].caption}</div>
      <div className="hs-dots" role="tablist" aria-label="Photos">
        {SLIDES.map((s, n) => (
          <button key={s.src} type="button" role="tab" aria-selected={n === i} aria-label={s.caption} className={n === i ? "on" : ""} onClick={() => setI(n)} />
        ))}
      </div>
    </div>
    </div>
  );
}
