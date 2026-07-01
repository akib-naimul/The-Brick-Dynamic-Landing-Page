# THE BRICK — *Some products you use. This one you unleash.*

A one-page, award-style web experience that sells a **plain red brick** as an ultra-premium luxury product. Built for a frontend design competition, it turns the most ordinary object imaginable into something you inexplicably *want* — through cinematic art direction, an interactive 3D hero, buttery smooth-scroll storytelling, and a genuinely fun mini-game.

### 🔗 [**View the Live Demo →**](https://the-brick-dynamic-landing-page.vercel.app/)

> **Concept:** treat a brick with the exact reverence a Swiss watchmaker gives a movement. The humour and the desire both come from total sincerity.

![Hero](./screenshots/01-hero.png)

---

## ✨ Highlights

- **Interactive 3D brick hero** — drag to spin it, and a warm light follows your cursor with a real soft shadow. The page is alive the instant you land.
- **Momentum smooth scrolling** (Lenis) + a **custom cursor** and **magnetic buttons** — the signature polish of a modern showcase site.
- **Scroll-driven storytelling** — kinetic typography, animated spec counters, and a pinned cinematic zoom through the brick's "provenance."
- **A real mini-game — _The Bricklayer_** — the classic stacking game: a brick slides across the top, tap to drop it, line it up, and build the tallest tower you can. Speed ramps up every level.
- **Fast & accessible** — heavy libraries are code-split, off-screen scenes pause to save the GPU, and everything honours `prefers-reduced-motion`.

---

## 🖼️ A look inside

| Technical Dossier | Provenance |
|---|---|
| ![Specs](./screenshots/03-spec-dossier.png) | ![Provenance](./screenshots/04-provenance.png) |

| The Bricklayer (mini-game) | The Acquisition |
|---|---|
| ![Game](./screenshots/06-game-play.png) | ![Offer](./screenshots/08-offer.png) |

---

## 🎮 How to play *The Bricklayer*

1. Scroll to the **Play** section and hit **▶ Start building**.
2. A brick slides left↔right across the top.
3. **Click / Tap / Space** to drop it onto the tower.
4. The part that overlaps the brick below stays — the overhang breaks off, so each miss makes your tower narrower.
5. Line them up perfectly to keep your full width. **Miss the stack entirely → game over.**
6. It gets faster with every level. How high can you build?

---

## 🛠️ Tech stack

| Purpose | Tech |
|---|---|
| Framework | **Next.js 14** (App Router) |
| 3D hero | **Three.js** (procedurally textured — no image assets) |
| Smooth scroll | **Lenis** |
| Animation / scroll triggers | **GSAP** + ScrollTrigger |
| Mini-game | Hand-built on a **2D `<canvas>`** (deterministic, no physics engine) |
| Styling | CSS Modules + a small design-token system |
| Fonts | Fraunces · Space Grotesk · Space Mono |

All visuals — the brick, textures, debris, particles — are generated in code. **No image files.**

---

## 🚀 Getting started

```bash
# install dependencies
npm install

# run the dev server
npm run dev
# → http://localhost:3000

# production build
npm run build
npm start
```

Requires Node.js 18+.

---

## 📁 Project structure

```
app/
  layout.js         # fonts + metadata
  page.js           # section composition
  globals.css       # design system + tokens
components/
  Hero.js           # headline + 3D brick + magnetic CTAs
  BrickHero3D.js    # interactive Three.js brick
  Manifesto.js      # scroll-scrubbed statement
  SpecSheet.js      # animated spec counters
  Provenance.js     # pinned cinematic zoom
  BrickStack.js     # "The Bricklayer" mini-game (canvas)
  Offer.js          # pricing + CSS 3D brick + add-to-cart
  Nav.js            # nav + scroll progress
  Cursor.js         # custom cursor
  Magnetic.js       # magnetic hover wrapper
  SmoothScroll.js   # Lenis + ScrollTrigger integration
screenshots/        # preview images
```

---

## ⚖️ Judging criteria, by design

- **Fluidity** — smooth scroll, 60fps scenes, off-screen pausing, code-split libraries.
- **Intuitive design** — you know what it is and where to interact within 3 seconds; the game needs zero instructions.
- **Frictionless UX** — every animation supports the story; nothing is motion for motion's sake.

---

## 👤 Author

Designed & built by **Naimul Hasan**.

🔗 **Live site:** https://the-brick-dynamic-landing-page.vercel.app/
