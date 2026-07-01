"use client";

import { useEffect, useRef } from "react";
import styles from "./SpecSheet.module.css";

const SPECS = [
  {
    value: 20,
    suffix: " MPa",
    label: "Compressive strength",
    note: "Withstands the weight of doubt.",
    decimals: 0,
  },
  {
    value: 9000,
    suffix: " yrs",
    label: "Proven design lifetime",
    note: "Babylon shipped. So did we.",
    decimals: 0,
  },
  {
    value: 2.7,
    suffix: " kg",
    label: "Hand-balanced mass",
    note: "Reassuringly, undeniably there.",
    decimals: 1,
  },
  {
    value: 100,
    suffix: "%",
    label: "Earth-sourced material",
    note: "Clay. Fire. Nothing else.",
    decimals: 0,
  },
];

export default function SpecSheet() {
  const rootRef = useRef(null);

  useEffect(() => {
    let ctx;
    (async () => {
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        // counters
        rootRef.current
          .querySelectorAll(`.${styles.num}`)
          .forEach((el) => {
            const end = parseFloat(el.dataset.value);
            const decimals = parseInt(el.dataset.decimals, 10);
            const obj = { v: 0 };
            gsap.to(obj, {
              v: end,
              duration: 2,
              ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 85%" },
              onUpdate: () => {
                el.textContent = obj.v
                  .toFixed(decimals)
                  .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
              },
            });
          });

        // card rise
        gsap.from(`.${styles.card}`, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 70%" },
        });

        gsap.from(`.${styles.head}`, {
          y: 30,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: rootRef.current, start: "top 78%" },
        });
      }, rootRef);
    })();
    return () => ctx?.revert();
  }, []);

  return (
    <section className={styles.specs} id="specs" ref={rootRef}>
      <div className="wrap">
        <div className={styles.head}>
          <p className="kicker">Technical Dossier</p>
          <h2 className={`display ${styles.title}`}>
            Measured. Weighed. <em>Unrivalled.</em>
          </h2>
        </div>

        <div className={styles.grid}>
          {SPECS.map((s, i) => (
            <div className={styles.card} key={i}>
              <div className={styles.index}>
                0{i + 1}
              </div>
              <div className={styles.value}>
                <span
                  className={`mono ${styles.num}`}
                  data-value={s.value}
                  data-decimals={s.decimals}
                >
                  0
                </span>
                <span className={styles.suffix}>{s.suffix}</span>
              </div>
              <div className={styles.label}>{s.label}</div>
              <div className={styles.note}>{s.note}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
