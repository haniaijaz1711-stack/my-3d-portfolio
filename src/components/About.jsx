import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const STORY_LINES = [
  "Every interface begins as stardust — raw intent waiting for structure.",
  "At Hania Dev, code, WebGL shaders, and visual craft converge into living worlds.",
  "From conversion-focused Shopify & WordPress builds to interactive 3D universes,",
  "each experience is engineered to feel effortless, luminous, and unforgettable.",
];

const CRAFT_PILLS = [
  "THREE.JS & WEBGL",
  "GSAP MOTION",
  "REACT ARCHITECTURE",
  "WORDPRESS SYSTEMS",
  "SHOPIFY COMMERCE",
  "GAME INTERACTION",
  "INVITATION DESIGN",
  "CANVA EXPERIENCES",
];

const About = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".about-reveal", {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
        },
      });

      gsap.from(".story-line", {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.16,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".story-lines",
          start: "top 78%",
          once: true,
        },
      });

      gsap.from(".craft-pill", {
        scale: 0.9,
        opacity: 0,
        duration: 0.65,
        stagger: 0.06,
        ease: "back.out(1.4)",
        scrollTrigger: {
          trigger: ".tech-list",
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="experience-section story" id="about" ref={sectionRef}>
      <div className="section-content about-layout">
        <div className="about-panel">
          <span className="eyebrow about-reveal">02 / COSMIC STORY &amp; CRAFT</span>

          <h2 className="about-reveal">
            Built For <span>Tomorrow&apos;s</span> Web.
          </h2>

          <div className="story-lines">
            {STORY_LINES.map((line, idx) => (
              <p className="story-line" key={idx}>
                {line}
              </p>
            ))}
          </div>

          <div className="about-metrics about-reveal">
            <div className="metric-card">
              <span className="metric-value">09+</span>
              <span className="metric-label">LAUNCHED WORLDS</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">3D</span>
              <span className="metric-label">REAL-TIME SHADERS</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">60FPS</span>
              <span className="metric-label">FLUID MOTION</span>
            </div>
          </div>

          <div className="tech-list" aria-label="Core Technologies and Craft">
            {CRAFT_PILLS.map((pill) => (
              <span className="craft-pill" key={pill}>
                {pill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <span className="section-index">02 / ABOUT &amp; VISION</span>
    </section>
  );
};

export default About;
