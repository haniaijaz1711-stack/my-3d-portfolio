import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const FILTERS = [
  "All",
  "WordPress",
  "Shopify",
  "Web Development",
  "Game Development",
  "Invitation Design",
  "Canva Website",
];

const PROJECTS = [
  {
    number: "01",
    name: "Umer Estate & Builders",
    categoryLabel: "REAL ESTATE WEBSITE",
    technology: "WORDPRESS",
    filters: ["WordPress", "Web Development"],
    description:
      "A high-trust real estate platform built to showcase prime properties, investment insights, and architectural listings.",
    url: "https://umerestate.pk",
    color: "#a879ff",
  },
  {
    number: "02",
    name: "Medical Book Store",
    categoryLabel: "E-COMMERCE BOOKSTORE",
    technology: "WORDPRESS",
    filters: ["WordPress", "Web Development"],
    description:
      "A structured medical bookstore with intuitive catalog browsing, curated categories, and seamless online checkout.",
    url: "https://medicalbookstore.pk",
    color: "#48c6ff",
  },
  {
    number: "03",
    name: "Solemates Slavy",
    categoryLabel: "ONLINE SHOE STORE",
    technology: "SHOPIFY",
    filters: ["Shopify", "Web Development"],
    description:
      "A luxury footwear e-commerce storefront crafted with refined product presentation and conversion-focused flows.",
    url: "https://solematesslavy.pk",
    color: "#ff75c8",
  },
  {
    number: "04",
    name: "Hania Digital Studio",
    categoryLabel: "CREATIVE AGENCY BRAND",
    technology: "WEB DEVELOPMENT",
    filters: ["Web Development"],
    description:
      "A signature digital studio concept uniting futuristic brand identity, interactive storytelling, and bespoke web solutions.",
    url: null,
    color: "#9b5cff",
  },
  {
    number: "05",
    name: "Forever Invites",
    categoryLabel: "DIGITAL INVITATION SUITE",
    technology: "INVITATION DESIGN",
    filters: ["Invitation Design", "Web Development"],
    description:
      "An expressive digital invitation collection crafted with romantic typography, tailored aesthetics, and celebratory flair.",
    url: null,
    color: "#f472b6",
  },
  {
    number: "06",
    name: "Flappy Bird",
    categoryLabel: "INTERACTIVE ARCADE GAME",
    technology: "GAME DEVELOPMENT",
    filters: ["Game Development", "Web Development"],
    description:
      "A responsive browser arcade game featuring crisp physics, real-time score tracking, and addictive gameplay loops.",
    url: "https://flappy-bird-blue-five.vercel.app/",
    color: "#38bdf8",
  },
  {
    number: "07",
    name: "A Special Invitation",
    categoryLabel: "BESPOKE EVENT INVITE",
    technology: "CANVA WEBSITE",
    filters: ["Invitation Design", "Canva Website"],
    description:
      "A curated digital invitation website designed with celebratory elegance, clear event details, and visual warmth.",
    url: "https://sea-turtle-cfgyxk.my.canva.site/a-special-invitation",
    color: "#c084fc",
  },
  {
    number: "08",
    name: "Invite From",
    categoryLabel: "PERSONALIZED INVITATION",
    technology: "CANVA WEBSITE",
    filters: ["Invitation Design", "Canva Website"],
    description:
      "An engaging interactive invitation site tailored to deliver memorable announcements across desktop and mobile.",
    url: "https://sea-turtle-cfgyxk.my.canva.site/invite-from",
    color: "#60a5fa",
  },
  {
    number: "09",
    name: "Creative Website",
    categoryLabel: "VISUAL WEB SHOWCASE",
    technology: "CANVA WEBSITE",
    filters: ["Canva Website", "Web Development"],
    description:
      "A modern visual-first web experience built with expressive layout composition, clean hierarchy, and editorial polish.",
    url: "https://sea-turtle-cfgyxk.my.canva.site/",
    color: "#e879f9",
  },
];

const Projects = () => {
  const [activeFilter, setActiveFilter] = useState("All");
  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  const filteredProjects = useMemo(() => {
    if (activeFilter === "All") return PROJECTS;
    return PROJECTS.filter((project) =>
      project.filters.includes(activeFilter)
    );
  }, [activeFilter]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".projects-header-reveal", {
        y: 30,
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Animate cards smoothly on filter change
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !gridRef.current) return;

    const cards = gridRef.current.querySelectorAll(".galaxy-project-card");
    gsap.fromTo(
      cards,
      { y: 24, opacity: 0, scale: 0.97 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.55,
        stagger: 0.06,
        ease: "power3.out",
        clearProps: "transform",
      }
    );
  }, [activeFilter]);

  const handleCardMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-6px)`;
  };

  const handleCardLeave = (e) => {
    e.currentTarget.style.transform = "";
  };

  return (
    <section
      className="experience-section projects"
      id="projects"
      ref={sectionRef}
    >
      <div className="section-content project-section-content">
        <span className="eyebrow projects-header-reveal">
          04 / SELECTED GALAXY ARCHIVE
        </span>

        <h2 className="projects-header-reveal">
          Projects <span>Beyond Limits.</span>
        </h2>

        <p className="project-intro projects-header-reveal">
          A curated constellation of e-commerce storefronts, custom web builds,
          interactive browser games, and bespoke invitation sites.
        </p>

        <div
          className="project-filters projects-header-reveal"
          role="tablist"
          aria-label="Filter projects by category"
        >
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter}
              className={`project-filter ${
                activeFilter === filter ? "active" : ""
              }`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="galaxy-projects" ref={gridRef}>
          {filteredProjects.map((project) => (
            <article
              className="galaxy-project-card"
              key={project.number}
              style={{ "--project-color": project.color }}
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
            >
              <div className="project-card-head">
                <div className="project-top">
                  <span className="project-num">{project.number} / 09</span>
                  <span className="project-tech-badge">{project.technology}</span>
                </div>

                <div className="project-universe" aria-hidden="true">
                  <div className="project-orbit orbit-one" />
                  <div className="project-orbit orbit-two" />
                  <div className="project-planet" />
                  <span className="project-star star-one">✦</span>
                  <span className="project-star star-two">✧</span>
                </div>
              </div>

              <div className="project-card-body">
                <span className="project-category">
                  {project.categoryLabel}
                </span>
                <h3>{project.name}</h3>
                <p className="project-description">{project.description}</p>
              </div>

              <div className="project-card-foot">
                {project.url ? (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-visit"
                  >
                    <span>EXPLORE LIVE SITE</span>
                    <ArrowUpRight size={15} className="visit-arrow" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="project-studio-tag">
                    <Sparkles size={13} aria-hidden="true" />
                    <span>FEATURED STUDIO SHOWCASE</span>
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="project-count">
          SHOWING {filteredProjects.length} OF {PROJECTS.length} COSMIC WORKS
        </div>
      </div>

      <span className="section-index">04 / SELECTED PROJECTS</span>
    </section>
  );
};

export default Projects;
