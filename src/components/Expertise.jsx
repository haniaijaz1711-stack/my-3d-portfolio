import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SKILLS = [
  {
    index: "01",
    title: "3D Web & Creative Frontend",
    subtitle: "THREE.JS · REACT · GLSL · GSAP",
    level: 95,
    accent: "#a879ff",
    description:
      "Immersive WebGL environments, custom particle shaders, smooth Lenis scrolling, and choreographed GSAP ScrollTrigger experiences.",
  },
  {
    index: "02",
    title: "E-Commerce & CMS Systems",
    subtitle: "WORDPRESS · SHOPIFY · CONVERSION UX",
    level: 94,
    accent: "#38bdf8",
    description:
      "High-trust business websites and tailored online stores built for speed, brand elegance, and seamless customer journeys.",
  },
  {
    index: "03",
    title: "Interactive & Game Experiences",
    subtitle: "CANVAS · PHYSICS · ARCADE LOGIC",
    level: 88,
    accent: "#ff69d4",
    description:
      "Playable browser experiences and responsive micro-interactions engineered with crisp timing and tactile feedback.",
  },
  {
    index: "04",
    title: "Visual & Invitation Design",
    subtitle: "CANVA WEBSITES · BRAND STORYTELLING",
    level: 92,
    accent: "#c084fc",
    description:
      "Bespoke digital invitations and expressive visual sites blending typography, color harmony, and memorable presentation.",
  },
];

const CIRCUMFERENCE = 2 * Math.PI * 30;

const Expertise = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".expertise-header", {
        y: 32,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      gsap.from(".skill-item", {
        y: 40,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".skills-grid",
          start: "top 78%",
          once: true,
        },
      });

      gsap.from(".orbital-progress-arc", {
        strokeDashoffset: CIRCUMFERENCE,
        duration: 1.4,
        stagger: 0.14,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".skills-grid",
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      className="experience-section expertise"
      id="expertise"
      ref={sectionRef}
    >
      <div className="section-content">
        <span className="eyebrow expertise-header">03 / ORBITAL CAPABILITIES</span>

        <h2 className="expertise-header">
          Cosmic <span>Expertise.</span>
        </h2>

        <p className="expertise-header">
          Precision engineering paired with futuristic visual storytelling across
          every layer of the modern web.
        </p>

        <div className="skills-grid">
          {SKILLS.map((skill) => {
            const offset =
              CIRCUMFERENCE - (skill.level / 100) * CIRCUMFERENCE;

            return (
              <article
                className="skill-item"
                key={skill.index}
                style={{ "--skill-accent": skill.accent }}
              >
                <div className="skill-top-row">
                  <div className="skill-meta">
                    <span className="skill-index">{skill.index} / DISCIPLINE</span>
                    <span className="skill-subtitle">{skill.subtitle}</span>
                  </div>

                  <div className="skill-orbital-meter" aria-label={`${skill.level}% proficiency`}>
                    <svg viewBox="0 0 72 72" className="orbital-svg">
                      <circle
                        cx="36"
                        cy="36"
                        r="30"
                        className="orbital-track"
                      />
                      <circle
                        cx="36"
                        cy="36"
                        r="30"
                        className="orbital-progress-arc"
                        strokeDasharray={CIRCUMFERENCE}
                        strokeDashoffset={offset}
                      />
                    </svg>
                    <span className="orbital-value">{skill.level}%</span>
                  </div>
                </div>

                <h3>{skill.title}</h3>
                <p>{skill.description}</p>
              </article>
            );
          })}
        </div>
      </div>

      <span className="section-index">03 / EXPERTISE</span>
    </section>
  );
};

export default Expertise;
