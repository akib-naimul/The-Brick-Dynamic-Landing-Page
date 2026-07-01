"use client";

import { useEffect, useRef } from "react";
import styles from "./Provenance.module.css";

const CHAPTERS = [
  {
    year: "7000 B.C.",
    title: "The First Fire",
    body: "Sun-dried mud became fired clay. The first object humankind chose to make permanent.",
  },
  {
    year: "575 B.C.",
    title: "The Ishtar Gate",
    body: "Babylon glazed us in lapis blue and called it a wonder of the world. We agreed.",
  },
  {
    year: "Today",
    title: "Your Shelf",
    body: "The same uncompromising object. Numbered, certified, and waiting to be unleashed.",
  },
];

export default function Provenance() {
  const rootRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    let ctx;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        // pin the stage and scrub a macro zoom + chapter swaps
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "+=300%",
            scrub: 0.7,
            pin: stageRef.current,
            anticipatePin: 1,
          },
        });

        if (!reduced) {
          tl.fromTo(
            `.${styles.texture}`,
            { scale: 1.05, filter: "brightness(0.7)" },
            { scale: 2.6, filter: "brightness(1)", ease: "none" },
            0
          );
        }

        const chapters = gsap.utils.toArray(`.${styles.chapter}`);
        chapters.forEach((ch, i) => {
          const at = i / chapters.length;
          tl.fromTo(
            ch,
            { opacity: 0, y: 40 },
            { opacity: 1, y: 0, duration: 0.18, ease: "power2.out" },
            at
          );
          if (i < chapters.length - 1) {
            tl.to(
              ch,
              { opacity: 0, y: -40, duration: 0.15, ease: "power2.in" },
              at + 0.22
            );
          }
        });
      }, rootRef);
    })();
    return () => ctx?.revert();
  }, []);

  return (
    <section className={styles.provenance} id="provenance" ref={rootRef}>
      <div className={styles.stage} ref={stageRef}>
        {/* procedural brick texture (pure CSS, no image files) */}
        <div className={styles.textureWrap} aria-hidden>
          <div className={styles.texture} />
          <div className={styles.grainLocal} />
        </div>

        <div className={styles.label}>
          <span className="kicker">Provenance</span>
        </div>

        <div className={styles.chapters}>
          {CHAPTERS.map((c, i) => (
            <div className={styles.chapter} key={i}>
              <div className={`mono ${styles.year}`}>{c.year}</div>
              <h3 className={`display ${styles.chTitle}`}>{c.title}</h3>
              <p className={styles.chBody}>{c.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
