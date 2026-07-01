"use client";

import { useEffect, useRef } from "react";
import styles from "./BrickHero3D.module.css";

/**
 * Interactive 3D brick (vanilla Three.js, no image assets).
 * - Drag to spin · auto-rotates when idle · cursor steers a warm light
 * - Real soft contact shadow
 * The page is alive the instant you land — that's the anti-boredom hook.
 */
export default function BrickHero3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const THREE = await import("three");
      if (cancelled || !mountRef.current) return;

      const mount = mountRef.current;
      let W = mount.clientWidth;
      let H = mount.clientHeight;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      // ---------- renderer ----------
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      mount.appendChild(renderer.domElement);

      // ---------- scene / camera ----------
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 100);
      camera.position.set(0, 0.6, 6.4);
      camera.lookAt(0, 0, 0);

      // ---------- procedural brick texture (canvas → texture) ----------
      function brickTexture() {
        const c = document.createElement("canvas");
        c.width = 512;
        c.height = 256;
        const x = c.getContext("2d");
        // base clay
        const g = x.createLinearGradient(0, 0, 512, 256);
        g.addColorStop(0, "#c2602f");
        g.addColorStop(0.5, "#a84e2b");
        g.addColorStop(1, "#7e3c20");
        x.fillStyle = g;
        x.fillRect(0, 0, 512, 256);
        // clay grain speckle
        for (let i = 0; i < 2600; i++) {
          const px = Math.random() * 512;
          const py = Math.random() * 256;
          const r = Math.random() * 2.2;
          const dark = Math.random() > 0.5;
          x.fillStyle = dark
            ? `rgba(60,28,14,${Math.random() * 0.35})`
            : `rgba(240,170,120,${Math.random() * 0.3})`;
          x.beginPath();
          x.arc(px, py, r, 0, Math.PI * 2);
          x.fill();
        }
        // subtle worn edges
        const v = x.createRadialGradient(256, 128, 80, 256, 128, 300);
        v.addColorStop(0, "rgba(0,0,0,0)");
        v.addColorStop(1, "rgba(30,14,8,0.45)");
        x.fillStyle = v;
        x.fillRect(0, 0, 512, 256);
        const tex = new THREE.CanvasTexture(c);
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        return tex;
      }
      const tex = brickTexture();

      // ---------- the brick ----------
      const geo = new THREE.BoxGeometry(2.4, 1.15, 1.05, 1, 1, 1);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        bumpMap: tex,
        bumpScale: 0.012,
        roughness: 0.82,
        metalness: 0.04,
      });
      const brick = new THREE.Mesh(geo, mat);
      brick.castShadow = true;
      brick.rotation.set(-0.22, 0.6, 0.05);
      scene.add(brick);

      // ---------- soft contact shadow ----------
      const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 14),
        new THREE.ShadowMaterial({ opacity: 0.42 })
      );
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -1.15;
      ground.receiveShadow = true;
      scene.add(ground);

      // ---------- lights ----------
      scene.add(new THREE.AmbientLight(0xffffff, 0.35));
      const hemi = new THREE.HemisphereLight(0xffd9b8, 0x1a0f0a, 0.5);
      scene.add(hemi);

      const key = new THREE.DirectionalLight(0xfff0e0, 2.1);
      key.position.set(-4, 6, 5);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 20;
      key.shadow.camera.left = -5;
      key.shadow.camera.right = 5;
      key.shadow.camera.top = 5;
      key.shadow.camera.bottom = -5;
      key.shadow.radius = 6;
      key.shadow.bias = -0.0005;
      scene.add(key);

      const rim = new THREE.DirectionalLight(0xe0703a, 1.4);
      rim.position.set(5, 2, -4);
      scene.add(rim);

      // ember light that chases the cursor
      const ember = new THREE.PointLight(0xe0703a, 2.2, 18, 2);
      ember.position.set(2, 2, 4);
      scene.add(ember);

      // ---------- interaction ----------
      let targetRotX = -0.22;
      let targetRotY = 0.6;
      let curRotX = targetRotX;
      let curRotY = targetRotY;
      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let spinVel = 0;
      let idleTimer = 0;
      let pointerNX = 0;
      let pointerNY = 0;

      const el = renderer.domElement;

      const onDown = (e) => {
        dragging = true;
        idleTimer = 0;
        lastX = e.clientX;
        lastY = e.clientY;
        el.setPointerCapture?.(e.pointerId);
      };
      const onMoveCanvas = (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        targetRotY += dx * 0.008;
        targetRotX += dy * 0.006;
        targetRotX = Math.max(-0.9, Math.min(0.9, targetRotX));
        spinVel = dx * 0.0008;
      };
      const onUp = () => {
        dragging = false;
        idleTimer = 0;
      };

      // cursor parallax on light + idle tilt (whole window)
      const onWindowMove = (e) => {
        pointerNX = (e.clientX / window.innerWidth) * 2 - 1;
        pointerNY = (e.clientY / window.innerHeight) * 2 - 1;
      };

      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMoveCanvas);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointermove", onWindowMove);

      // ---------- animation loop ----------
      let raf;
      let paused = false;
      const clock = new THREE.Clock();
      const animate = () => {
        if (paused) return;
        const dt = clock.getDelta();
        const t = clock.elapsedTime;

        if (!dragging) {
          idleTimer += dt;
          // resume gentle auto-spin after a moment of stillness
          if (!reduced && idleTimer > 0.6) {
            targetRotY += 0.16 * dt + spinVel;
            spinVel *= 0.95;
          }
          // subtle parallax tilt toward cursor when idle
          targetRotX += (-0.22 + pointerNY * 0.18 - targetRotX) * 0.02;
        }

        curRotY += (targetRotY - curRotY) * 0.08;
        curRotX += (targetRotX - curRotX) * 0.08;
        brick.rotation.y = curRotY;
        brick.rotation.x = curRotX;

        // float
        brick.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.06;

        // ember light follows cursor in view space
        ember.position.x += (pointerNX * 4 - ember.position.x) * 0.06;
        ember.position.y += (-pointerNY * 3 + 1 - ember.position.y) * 0.06;

        renderer.render(scene, camera);
        raf = requestAnimationFrame(animate);
      };
      animate();

      // ---------- resize ----------
      const ro = new ResizeObserver(() => {
        W = mount.clientWidth;
        H = mount.clientHeight;
        camera.aspect = W / H;
        camera.updateProjectionMatrix();
        renderer.setSize(W, H);
      });
      ro.observe(mount);

      // ---------- pause rendering when scrolled off-screen (perf) ----------
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            if (paused) {
              paused = false;
              clock.getDelta(); // discard the gap so it doesn't jump
              animate();
            }
          } else {
            paused = true;
          }
        },
        { threshold: 0.01 }
      );
      io.observe(mount);

      cleanup = () => {
        paused = true;
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMoveCanvas);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointermove", onWindowMove);
        geo.dispose();
        mat.dispose();
        tex.dispose();
        ground.geometry.dispose();
        ground.material.dispose();
        renderer.dispose();
        el.remove();
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div className={styles.host} ref={mountRef}>
      <div className={styles.spin} aria-hidden>
        <span /> drag to spin
      </div>
    </div>
  );
}
