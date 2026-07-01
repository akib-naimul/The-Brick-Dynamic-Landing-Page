"use client";

import { useEffect, useRef, useState } from "react";
import Magnetic from "./Magnetic";
import styles from "./BrickStack.module.css";

/**
 * THE BRICKLAYER — the classic "Stack" game, hand-built on a 2D canvas.
 *
 * Rules (obvious in 3 seconds):
 *   A brick slides left↔right. CLICK / TAP / SPACE to drop it.
 *   The part that overlaps the brick below stays; the overhang breaks off and
 *   your next brick is that bit narrower. Miss completely → game over.
 *   Build the tallest tower you can.
 *
 * No physics engine, no camera tricks — fully deterministic and bulletproof.
 */
export default function BrickStack() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const stateRef = useRef(null);
  const apiRef = useRef(null);

  const [phase, setPhase] = useState("idle"); // idle | playing | over
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let W = container.clientWidth;
    let H = container.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const PALETTE = ["#b0552f", "#c2602f", "#a84e2b", "#9a4626", "#cf6a38"];
    const BLOCK_H = 40;

    // ---- mutable game state ----
    const g = {
      phase: "idle",
      placed: [], // [{x, w, colorIndex}] index 0 = base, growing upward
      current: null, // {x, w, dir, colorIndex}
      falling: [], // overhang slices animating away
      camY: 0, // vertical scroll offset (eased)
      raf: 0,
      lastPerfect: 0,
    };
    stateRef.current = g;

    function sizeCanvas() {
      W = container.clientWidth;
      H = container.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeCanvas();

    const baseTopScreen = () => H - 56; // where the base's top sits on screen
    // clear per-level ramp: each brick placed makes the swing noticeably faster
    const speedFor = (n) => Math.min(13, 2.4 + n * 0.6);

    function start() {
      g.placed = [
        { x: W * 0.25, w: W * 0.5, colorIndex: 0 }, // wide base — first drop can't miss
      ];
      g.falling = [];
      g.camY = 0;
      g.current = makeCurrent();
      g.phase = "playing";
      setScore(0);
      setPhase("playing");
      if (!g.raf) loop();
    }

    function makeCurrent() {
      const below = g.placed[g.placed.length - 1];
      const w = below.w;
      const fromLeft = g.placed.length % 2 === 0;
      return {
        x: fromLeft ? 0 : W - w,
        w,
        dir: fromLeft ? 1 : -1,
        colorIndex: g.placed.length % PALETTE.length,
      };
    }

    function drop() {
      if (g.phase !== "playing" || !g.current) return;
      const below = g.placed[g.placed.length - 1];
      const cur = g.current;

      // perfect-ish snap
      if (Math.abs(cur.x - below.x) < 8) {
        cur.x = below.x;
        cur.w = below.w;
        g.lastPerfect = performance.now();
      }

      const left = Math.max(cur.x, below.x);
      const right = Math.min(cur.x + cur.w, below.x + below.w);
      const overlap = right - left;

      if (overlap <= 0) {
        // total miss → the whole brick falls away, game over
        g.falling.push({
          x: cur.x,
          w: cur.w,
          y: rowScreenY(g.placed.length),
          vy: 0,
          vx: cur.dir * 2,
          colorIndex: cur.colorIndex,
        });
        g.current = null;
        endGame();
        return;
      }

      // overhang breaks off
      if (cur.x < left) {
        g.falling.push({
          x: cur.x,
          w: left - cur.x,
          y: rowScreenY(g.placed.length),
          vy: 0,
          vx: -2,
          colorIndex: cur.colorIndex,
        });
      }
      if (cur.x + cur.w > right) {
        g.falling.push({
          x: right,
          w: cur.x + cur.w - right,
          y: rowScreenY(g.placed.length),
          vy: 0,
          vx: 2,
          colorIndex: cur.colorIndex,
        });
      }

      g.placed.push({ x: left, w: overlap, colorIndex: cur.colorIndex });
      setScore(g.placed.length - 1);
      g.current = makeCurrent();
    }

    function endGame() {
      g.phase = "over";
      setPhase("over");
      setBest((b) => {
        const s = g.placed.length - 1;
        return s > b ? s : b;
      });
    }

    // world row index → screen Y of that row's TOP (with camera)
    function rowScreenY(index) {
      return baseTopScreen() - index * BLOCK_H + g.camY;
    }

    function drawBrick(x, y, w, color) {
      const h = BLOCK_H;
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, color);
      grad.addColorStop(1, shade(color, -0.22));
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(60,28,14,0.85)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      // mortar line
      ctx.strokeStyle = "rgba(0,0,0,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + h / 2);
      ctx.lineTo(x + w - 6, y + h / 2);
      ctx.stroke();
    }

    function shade(hex, amt) {
      const n = parseInt(hex.slice(1), 16);
      let r = (n >> 16) & 255;
      let gg = (n >> 8) & 255;
      let b = n & 255;
      r = Math.max(0, Math.min(255, Math.round(r + r * amt)));
      gg = Math.max(0, Math.min(255, Math.round(gg + gg * amt)));
      b = Math.max(0, Math.min(255, Math.round(b + b * amt)));
      return `rgb(${r},${gg},${b})`;
    }

    function update() {
      // camera: keep the active row near the upper third once the tower is tall
      const topIndex = g.placed.length; // where the current brick will land
      const towerPixels = topIndex * BLOCK_H;
      const target = Math.max(0, towerPixels - H * 0.45);
      g.camY += (target - g.camY) * 0.12;

      // move the sliding brick
      if (g.phase === "playing" && g.current) {
        const sp = speedFor(g.placed.length) * (reduced ? 0.6 : 1);
        g.current.x += g.current.dir * sp;
        if (g.current.x <= 0) {
          g.current.x = 0;
          g.current.dir = 1;
        } else if (g.current.x + g.current.w >= W) {
          g.current.x = W - g.current.w;
          g.current.dir = -1;
        }
      }

      // animate falling slices
      for (const f of g.falling) {
        f.vy += 0.9;
        f.y += f.vy;
        f.x += f.vx;
      }
      g.falling = g.falling.filter((f) => f.y < H + 200);
    }

    function render() {
      ctx.clearRect(0, 0, W, H);

      // placed tower (block i's top sits at row i)
      for (let i = 0; i < g.placed.length; i++) {
        const b = g.placed[i];
        const y = rowScreenY(i);
        if (y > H + BLOCK_H || y < -BLOCK_H) continue; // cull off-screen
        drawBrick(b.x, y, b.w, PALETTE[b.colorIndex]);
      }

      // perfect-placement flash on the top block
      if (performance.now() - g.lastPerfect < 250 && g.placed.length > 1) {
        const t = 1 - (performance.now() - g.lastPerfect) / 250;
        const b = g.placed[g.placed.length - 1];
        const y = rowScreenY(g.placed.length - 1);
        ctx.strokeStyle = `rgba(255,220,180,${t})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(b.x - 2, y - 2, b.w + 4, BLOCK_H + 4);
      }

      // falling overhang slices
      for (const f of g.falling) {
        drawBrick(f.x, f.y, f.w, PALETTE[f.colorIndex]);
      }

      // sliding (active) brick + drop guide, one row above the tower top
      if (g.phase === "playing" && g.current) {
        const c = g.current;
        const y = rowScreenY(g.placed.length);
        const cx = c.x + c.w / 2;
        // dashed guide line down to the tower top
        ctx.strokeStyle = "rgba(224,112,58,0.4)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.moveTo(cx, y + BLOCK_H);
        ctx.lineTo(cx, rowScreenY(g.placed.length - 1));
        ctx.stroke();
        ctx.setLineDash([]);
        drawBrick(c.x, y, c.w, PALETTE[c.colorIndex]);
      }
    }

    function loop() {
      update();
      render();
      g.raf = requestAnimationFrame(loop);
    }

    // ---- input ----
    const onPress = (e) => {
      if (g.phase === "playing") {
        e.preventDefault();
        drop();
      }
    };
    const onKey = (e) => {
      if (e.code === "Space" && g.phase === "playing") {
        e.preventDefault();
        drop();
      }
    };
    container.addEventListener("pointerdown", onPress);
    window.addEventListener("keydown", onKey);

    // start the render loop (shows idle frame); game begins on Start
    loop();

    // pause when fully off-screen
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !g.raf) {
          loop();
        } else if (!entry.isIntersecting && g.raf) {
          cancelAnimationFrame(g.raf);
          g.raf = 0;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      if (
        Math.abs(container.clientWidth - W) < 2 &&
        Math.abs(container.clientHeight - H) < 2
      )
        return;
      sizeCanvas();
    });
    ro.observe(container);

    apiRef.current = { start };

    return () => {
      cancelAnimationFrame(g.raf);
      g.raf = 0;
      io.disconnect();
      ro.disconnect();
      container.removeEventListener("pointerdown", onPress);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <section className={styles.game} id="game">
      <div className={`wrap ${styles.head}`}>
        <div>
          <p className="kicker">The Bricklayer · Mini-Game</p>
          <h2 className={`display ${styles.title}`}>
            How high can you <em>build?</em>
          </h2>
          <p className={`lede ${styles.sub}`}>
            A brick slides across the top. Drop it so it overlaps the one below.
            The overhang breaks off — line them up perfectly to keep your full
            width. Empires were built one brick at a time.
          </p>
        </div>
        <div className={styles.scoreboard}>
          <div className={styles.scoreItem}>
            <span className={styles.scoreLabel}>Height</span>
            <span className={`mono ${styles.scoreVal}`}>{score}</span>
          </div>
          <div className={styles.scoreItem}>
            <span className={styles.scoreLabel}>Best</span>
            <span className={`mono ${styles.scoreValDim}`}>{best}</span>
          </div>
        </div>
      </div>

      <div className={styles.arena} ref={containerRef}>
        <canvas ref={canvasRef} className={styles.canvas} />

        {phase === "playing" && (
          <div className={styles.howto}>
            <span className={styles.kbd}>Click</span> /{" "}
            <span className={styles.kbd}>Tap</span> /{" "}
            <span className={styles.kbd}>Space</span> to drop
          </div>
        )}

        {phase === "idle" && (
          <div className={styles.overlay}>
            <h3 className={`display ${styles.overlayTitle}`}>The Bricklayer</h3>
            <p className={styles.overlayText}>
              A brick slides across the top — drop it to stack it. Line each one
              up and build your legacy as high as it&apos;ll go.
            </p>
            <Magnetic strength={0.5}>
              <button className="btn" onClick={() => apiRef.current?.start()}>
                ▶ Start building
              </button>
            </Magnetic>
          </div>
        )}

        {phase === "over" && (
          <div className={styles.overlay}>
            <p className="kicker">Tower toppled</p>
            <h3 className={`display ${styles.overlayTitle}`}>
              {score} bricks high
            </h3>
            <p className={styles.overlayText}>
              {score >= best && score > 0
                ? "A new personal record. Babylon would be proud."
                : `Your best stands at ${best}. Try again.`}
            </p>
            <Magnetic strength={0.5}>
              <button className="btn" onClick={() => apiRef.current?.start()}>
                ↻ Build again
              </button>
            </Magnetic>
          </div>
        )}
      </div>
    </section>
  );
}
