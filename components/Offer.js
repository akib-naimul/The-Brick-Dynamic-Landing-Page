"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Offer.module.css";

export default function Offer() {
  const rootRef = useRef(null);
  const brickRef = useRef(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let ctx;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.from(`.${styles.rise}`, {
          y: 40,
          opacity: 0,
          duration: 1,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
        });
        // slow idle rotation of the showcase brick
        gsap.to(`.${styles.brick}`, {
          rotateY: 360,
          duration: 22,
          ease: "none",
          repeat: -1,
        });
      }, rootRef);
    })();
    return () => ctx?.revert();
  }, []);

  async function addToCart() {
    if (added) return;
    setAdded(true);
    const gsap = (await import("gsap")).default;
    // satisfying flourish: brick "drops into cart"
    gsap.fromTo(
      brickRef.current,
      { scale: 1 },
      {
        scale: 0.86,
        duration: 0.12,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut",
      }
    );
  }

  return (
    <section className={styles.offer} id="offer" ref={rootRef}>
      <div className={`wrap ${styles.inner}`}>
        <div className={styles.left}>
          <p className={`kicker ${styles.rise}`}>The Acquisition</p>
          <h2 className={`display ${styles.title} ${styles.rise}`}>
            Own number <em>00,001</em> of 10,000.
          </h2>
          <p className={`lede ${styles.rise}`}>
            Each brick arrives in a hand-folded crate with a numbered
            certificate of permanence. No charging cable. No firmware. No
            expiry.
          </p>

          <div className={`${styles.priceRow} ${styles.rise}`}>
            <div>
              <div className={styles.priceLabel}>Today</div>
              <div className={styles.price}>
                ৳<span>24,999</span>
              </div>
            </div>
            <div className={styles.was}>
              <div className={styles.priceLabel}>Eternity-adjusted</div>
              <div className={styles.strike}>৳∞</div>
            </div>
          </div>

          <div className={`${styles.actions} ${styles.rise}`}>
            <button
              className={`btn ${styles.cta}`}
              onClick={addToCart}
              disabled={added}
            >
              {added ? "✓ Added — it's yours" : "Acquire the brick"}
            </button>
            <a className="btn btn-ghost" href="#game">
              Play again
            </a>
          </div>

          <ul className={`${styles.assurance} ${styles.rise}`}>
            <li>Free planetary shipping</li>
            <li>9,000-year warranty</li>
            <li>Returns accepted by 11,026 A.D.</li>
          </ul>
        </div>

        <div className={`${styles.right} ${styles.rise}`}>
          <div className={styles.stageBrick}>
            <div className={styles.pedestal} aria-hidden />
            <div className={styles.brick} ref={brickRef} aria-hidden>
              <span className={styles.face} data-face="front" />
              <span className={styles.face} data-face="back" />
              <span className={styles.face} data-face="right" />
              <span className={styles.face} data-face="left" />
              <span className={styles.face} data-face="top" />
              <span className={styles.face} data-face="bottom" />
            </div>
            <div className={styles.spot} aria-hidden />
          </div>
          <div className={styles.cert}>
            <span className="mono">CERTIFICATE OF PERMANENCE</span>
            <span className="mono">№ 00,001 / 10,000</span>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <div className="wrap">
          <div className="hr-line" />
          <div className={styles.footRow}>
            <span className="display">THE BRICK</span>
            <span className={`mono ${styles.footNote}`}>
              Some products you use. This one you unleash.
            </span>
            <span className={`mono ${styles.footNote}`}>
              © {new Date().getFullYear()} · An edition of 10,000
            </span>
          </div>
        </div>
      </footer>
    </section>
  );
}
