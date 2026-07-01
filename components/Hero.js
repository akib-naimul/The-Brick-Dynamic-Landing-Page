"use client";

import { useEffect, useRef } from "react";
import BrickHero3D from "./BrickHero3D";
import Magnetic from "./Magnetic";
import styles from "./Hero.module.css";

export default function Hero() {
  const rootRef = useRef(null);

  useEffect(() => {
    let ctx;
    (async () => {
      const gsap = (await import("gsap")).default;
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(`.${styles.kicker}`, { y: 20, opacity: 0, duration: 0.8 })
          .from(
            `.${styles.line} span`,
            { yPercent: 120, duration: 1.1, stagger: 0.12 },
            "-=0.4"
          )
          .from(`.${styles.sub}`, { y: 24, opacity: 0, duration: 0.9 }, "-=0.6")
          .from(
            `.${styles.tagline}`,
            { y: 20, opacity: 0, duration: 0.9 },
            "-=0.6"
          )
          .from(
            `.${styles.ctaRow} > *`,
            { y: 20, opacity: 0, duration: 0.8, stagger: 0.1 },
            "-=0.6"
          )
          .from(`.${styles.arena}`, { opacity: 0, duration: 1.4 }, "-=1.2")
          .from(`.${styles.scroll}`, { opacity: 0, duration: 0.8 }, "-=0.3");
      }, rootRef);
    })();
    return () => ctx?.revert();
  }, []);

  return (
    <section className={styles.hero} ref={rootRef} id="top">
      <div className={styles.glow} aria-hidden />

      <div className={`wrap ${styles.inner}`}>
        <div className={styles.copy}>
          <p className={`kicker ${styles.kicker}`}>
            Edition of 10,000 · Est. 7000 B.C.
          </p>

          <h1 className={`display ${styles.title}`}>
            <span className={styles.line}>
              <span>The</span>
            </span>
            <span className={styles.line}>
              <span>
                <em>Brick.</em>
              </span>
            </span>
          </h1>

          <p className={`lede ${styles.sub}`}>
            Twenty megapascals of conviction. The oldest luxury object known to
            civilization — and the only product you don&apos;t use, but{" "}
            <em>unleash</em>.
          </p>

          <p className={styles.tagline}>
            <span className={styles.taglineMark}>“</span>
            Some products you use. This one you unleash.
          </p>

          <div className={styles.ctaRow}>
            <Magnetic strength={0.5}>
              <a href="#game" className="btn">
                Play the game
              </a>
            </Magnetic>
            <Magnetic strength={0.4}>
              <a href="#offer" className="btn btn-ghost">
                Acquire — ৳24,999
              </a>
            </Magnetic>
          </div>
        </div>

        <div className={styles.arena}>
          <BrickHero3D />
        </div>
      </div>

      <a href="#manifesto" className={styles.scroll} aria-label="Scroll down">
        <span className={styles.scrollText}>Scroll</span>
        <span className={styles.scrollLine} />
      </a>
    </section>
  );
}
