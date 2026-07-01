"use client";

import { useEffect } from "react";

/**
 * Lenis momentum scrolling, wired into GSAP ScrollTrigger.
 * This is the single biggest "premium feel" upgrade — buttery inertia scroll.
 * Disabled automatically for users who prefer reduced motion.
 */
export default function SmoothScroll() {
  useEffect(() => {
    let cleanup = () => {};
    (async () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const Lenis = (await import("lenis")).default;
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({
        lerp: 0.09,
        wheelMultiplier: 1,
        smoothWheel: true,
      });

      lenis.on("scroll", ScrollTrigger.update);
      const onTick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      // anchor links should glide, not jump
      const onClick = (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a) return;
        const id = a.getAttribute("href");
        if (id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: 0, duration: 1.4 });
      };
      document.addEventListener("click", onClick);

      cleanup = () => {
        document.removeEventListener("click", onClick);
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };
    })();
    return () => cleanup();
  }, []);

  return null;
}
