import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowDownRight, Sparkles } from "lucide-react";
import MagneticButton from "./MagneticButton";

const Hero = ({ ready = true, onNavigate }) => {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);

  // GSAP Entrance Animation
  useEffect(() => {
    if (!ready) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 32,
        opacity: 0,
        duration: 1,
        stagger: 0.12,
        ease: "power3.out",
        delay: 0.15,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [ready]);

  // Right-Side Dot Particle Portrait + Hover Photo Reveal
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const image = new Image();
    image.src = "/portrait.jpg"; // public/portrait.jpg mein rakhein

    let width = 0;
    let height = 0;
    let particles = [];
    let animationId = null;
    let imageLoaded = false;

    const mouse = {
      x: -2000,
      y: -2000,
    };

    const GAP = 3.5; // Thora tight gap taake face aur embroidery detail saaf aaye
    const DOT_BASE = 1.55; // Crisp dots for warm/gold tones
    const RADIUS = 100; // Mouse ka asar area
    const REPULSE_FORCE = 3.4; // Dots move karne ki force

    const getPortraitRect = () => {
      if (!imageLoaded || !image.naturalWidth || !image.naturalHeight) {
        return null;
      }

      const scale =
        Math.min(width / image.naturalWidth, height / image.naturalHeight) *
        0.94;
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      const x = (width - w) / 2;
      const y = (height - h) / 2;

      return { x, y, w, h };
    };

    const buildParticles = () => {
      const rect = getPortraitRect();
      if (!rect || width < 2 || height < 2) {
        particles = [];
        return;
      }

      const intW = Math.floor(width);
      const intH = Math.floor(height);

      const offscreen = document.createElement("canvas");
      offscreen.width = intW;
      offscreen.height = intH;

      const offCtx = offscreen.getContext("2d", {
        willReadFrequently: true,
      });
      if (!offCtx) return;

      offCtx.drawImage(image, rect.x, rect.y, rect.w, rect.h);

      let pixels;
      try {
        pixels = offCtx.getImageData(0, 0, intW, intH).data;
      } catch {
        particles = [];
        return;
      }

      const nextParticles = [];

      for (let y = 0; y < intH; y += GAP) {
        for (let x = 0; x < intW; x += GAP) {
          const stepX = Math.floor(x);
          const stepY = Math.floor(y);
          const idx = (stepY * intW + stepX) * 4;
          const alpha = pixels[idx + 3];

          if (alpha < 40) continue;

          const r = pixels[idx];
          const g = pixels[idx + 1];
          const b = pixels[idx + 2];
          const brightness = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

          // Bohat dark shadow/background dots skip karein taake portrait prominent lage
          if (brightness < 0.08) continue;

          nextParticles.push({
            x: Math.random() * intW,
            y: Math.random() * intH,
            tx: stepX,
            ty: stepY,
            vx: 0,
            vy: 0,
            color: `rgba(${r}, ${g}, ${b}, 1)`,
            size: DOT_BASE * (0.62 + brightness * 0.65),
          });
        }
      }

      particles = nextParticles;
    };

    const handleResize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = Math.max(1, box.width || canvas.parentElement?.clientWidth || 420);
      height = Math.max(
        1,
        box.height || canvas.parentElement?.clientHeight || 500
      );

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (imageLoaded) {
        buildParticles();
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const portrait = getPortraitRect();
      const hasMouse = mouse.x > -1000 && mouse.y > -1000;

      // 1. Dot particles draw aur mouse repulsion
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (hasMouse) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);

          if (dist < RADIUS && dist > 0.001) {
            const factor = (1 - dist / RADIUS) * REPULSE_FORCE;
            p.vx += (dx / dist) * factor;
            p.vy += (dy / dist) * factor;
          }
        }

        // Original position par wapas aane ki spring motion
        p.vx += (p.tx - p.x) * 0.05;
        p.vy += (p.ty - p.y) * 0.05;

        // Smooth damping
        p.vx *= 0.84;
        p.vy *= 0.84;

        p.x += p.vx;
        p.y += p.vy;

        // Cursor ke qareeb dots thore halka hon taake neeche ki asli pic clear dikhe
        let dotAlpha = 1;
        if (hasMouse) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < RADIUS * 1.15) {
            dotAlpha = Math.max(0.1, mDist / (RADIUS * 1.15));
          }
        }

        ctx.save();
        ctx.globalAlpha = dotAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Mouse ke neeche se original photo prominent reveal
      if (portrait && hasMouse) {
        const revealRadius = RADIUS * 1.35;

        ctx.save();
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, revealRadius, 0, Math.PI * 2);
        ctx.clip();

        const grad = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          revealRadius * 0.12,
          mouse.x,
          mouse.y,
          revealRadius
        );
        grad.addColorStop(0, "rgba(0, 0, 0, 1)");
        grad.addColorStop(0.68, "rgba(0, 0, 0, 0.78)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");

        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = Math.floor(width);
        tempCanvas.height = Math.floor(height);
        const tCtx = tempCanvas.getContext("2d");

        if (tCtx) {
          tCtx.drawImage(
            image,
            portrait.x,
            portrait.y,
            portrait.w,
            portrait.h
          );
          tCtx.globalCompositeOperation = "destination-in";
          tCtx.fillStyle = grad;
          tCtx.fillRect(0, 0, width, height);

          ctx.drawImage(tempCanvas, 0, 0);
        }

        ctx.restore();
      }

      animationId = requestAnimationFrame(render);
    };

    const updatePointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    const clearPointer = () => {
      mouse.x = -2000;
      mouse.y = -2000;
    };

    image.onload = () => {
      imageLoaded = true;
      handleResize();
    };

    image.onerror = () => {
      console.warn(
        "Image load nahi ho saki: /portrait.jpg ko public folder mein check karein."
      );
    };

    canvas.addEventListener("pointermove", updatePointer);
    canvas.addEventListener("pointerleave", clearPointer);
    window.addEventListener("resize", handleResize);

    handleResize();
    render();

    return () => {
      if (animationId) cancelAnimationFrame(animationId);
      canvas.removeEventListener("pointermove", updatePointer);
      canvas.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <section className="hero" id="hero" ref={sectionRef}>
      <div className="hero-grid">
        {/* LEFT SIDE: TEXT & CTA */}
        <div className="hero-content">
          <div className="hero-badge hero-stagger">
            <Sparkles size={12} aria-hidden="true" />
            <span>HANIA DEV — CREATIVE DEVELOPER &amp; DIGITAL MARKETER</span>
          </div>

          <h1 className="hero-stagger">
            Crafting Digital
            <br />
            <span style={{ color: "#a855f7" }}>Galaxies</span> Beyond
            <br />
            Imagination.
          </h1>

          <p className="hero-description hero-stagger">
            Designing futuristic web universes, high-converting e-commerce
            experiences, interactive games, and bespoke visual worlds where
            motion meets precision engineering.
          </p>

          <div className="hero-cta-row hero-stagger">
            <MagneticButton
              as="a"
              href="#projects"
              className="explore-link primary-glow"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.("projects");
              }}
            >
              <span>EXPLORE UNIVERSE</span>
              <ArrowDownRight size={16} aria-hidden="true" />
            </MagneticButton>

            <MagneticButton
              as="a"
              href="#contact"
              className="explore-link secondary-glass"
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.("contact");
              }}
            >
              <span>ENTER PORTAL</span>
            </MagneticButton>
          </div>
        </div>

        {/* RIGHT SIDE: DOT PARTICLE PORTRAIT + MOUSE REVEAL */}
        <div className="hero-particle-image hero-stagger">
          <canvas ref={canvasRef} />
        </div>
      </div>

      <div className="hero-footer">
        <span>01 / ORIGIN SECTOR — 2027 EDITION</span>
        <span className="scroll-cue">SCROLL TO JOURNEY ↓</span>
      </div>
    </section>
  );
};

export default Hero;