"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

type Slide = { src: string; alt: string; caption: string; pos: string };

// pos = which part of the photo stays in view when it fills the whole hero.
const SLIDES: Slide[] = [
  { src: "/hero.jpg", alt: "Containers, trucks and cranes at a cargo port", caption: "Training for the trade", pos: "60% 50%" },
  { src: "/hero/graduation-1.jpg", alt: "Manchilui graduates in gowns with the Director and staff", caption: "Our graduates", pos: "50% 40%" },
  { src: "/hero/students-1.jpg", alt: "Manchilui students and a lecturer on the campus steps", caption: "Life at Manchilui", pos: "50% 22%" },
  { src: "/hero/graduation-2.jpg", alt: "Graduates celebrating with their caps in the air", caption: "Graduation day", pos: "50% 35%" },
  { src: "/hero/students-2.jpg", alt: "Smiling Manchilui students on the campus steps", caption: "Our students", pos: "50% 20%" },
];

const EVERY = 5500;

/** Full-width photo background for the home hero: cross-fades with a slow zoom. Still for users who prefer less motion. */
export default function HeroVisual() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % SLIDES.length), EVERY);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <div className="hero-bg" aria-hidden="true">
        {SLIDES.map((s, n) => (
          <div key={s.src} className={`hs ${n === i ? "on" : ""}`}>
            <Image src={s.src} alt="" fill sizes="100vw" priority={n === 0} className="hs-img" style={{ objectFit: "cover", objectPosition: s.pos }} />
          </div>
        ))}
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-ui">
        <span className="hs-caption">{SLIDES[i].caption}</span>
        <div className="hs-dots" role="tablist" aria-label="Photos">
          {SLIDES.map((s, n) => (
            <button key={s.src} type="button" role="tab" aria-selected={n === i} aria-label={`${s.caption}: ${s.alt}`} className={n === i ? "on" : ""} onClick={() => setI(n)} />
          ))}
        </div>
      </div>
    </>
  );
}
