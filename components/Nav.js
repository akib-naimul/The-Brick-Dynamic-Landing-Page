"use client";

import { useEffect, useRef } from "react";
import styles from "./Nav.module.css";

export default function Nav() {
  const barRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const h =
        document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? window.scrollY / h : 0;
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={styles.nav}>
      <a href="#top" className={styles.brand}>
        <span className={styles.mark} aria-hidden />
        THE&nbsp;BRICK
      </a>
      <div className={styles.links}>
        <a href="#specs">Dossier</a>
        <a href="#provenance">Provenance</a>
        <a href="#game">Play</a>
        <a href="#offer" className={styles.acquire}>
          Acquire
        </a>
      </div>
      <div className={styles.progress}>
        <span className={styles.bar} ref={barRef} />
      </div>
    </nav>
  );
}
