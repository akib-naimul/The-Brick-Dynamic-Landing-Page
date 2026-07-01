"use client";

import { useEffect, useRef } from "react";
import styles from "./Manifesto.module.css";

const WORDS = [
  "Forged",
  "in",
  "fire.",
  "Owned",
  "by",
  "empires.",
  "Outlasts",
  "every",
  "product",
  "you",
  "have",
  "ever",
  "bought.",
];

export default function Manifesto() {
  const rootRef = useRef(null);

  useEffect(() => {
    let ctx;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        gsap.fromTo(
          `.${styles.word}`,
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.5,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top 75%",
              end: "bottom 60%",
              scrub: 0.6,
            },
          }
        );
      }, rootRef);
    })();
    return () => ctx?.revert();
  }, []);

  return (
    <section className={styles.manifesto} id="manifesto" ref={rootRef}>
      <div className="wrap">
        <p className={`kicker ${styles.kicker}`}>The Manifesto</p>
        <p className={`display ${styles.statement}`}>
          {WORDS.map((w, i) => (
            <span key={i} className={styles.word}>
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
