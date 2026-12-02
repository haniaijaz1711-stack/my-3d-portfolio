import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, Copy, Globe, Mail, Sparkles } from "lucide-react";
import MagneticButton from "./MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const Contact = () => {
  const sectionRef = useRef(null);
  const portalRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const email = "hello@haniadev.com";

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".contact-reveal", {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.14,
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

  const handleSectionMove = (e) => {
    const portal = portalRef.current;
    if (!portal || window.matchMedia("(pointer: coarse)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 26;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 26;
    portal.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(1.03)`;
  };

  const handleSectionLeave = () => {
    if (!portalRef.current) return;
    portalRef.current.style.transform = "translate3d(0, 0, 0) scale(1)";
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <section
      className="experience-section contact"
      id="contact"
      ref={sectionRef}
      onMouseMove={handleSectionMove}
      onMouseLeave={handleSectionLeave}
    >
      <div className="cosmic-portal-stage" aria-hidden="true">
        <div className="cosmic-portal" ref={portalRef}>
          <div className="portal-ring portal-outer" />
          <div className="portal-ring portal-mid" />
          <div className="portal-ring portal-inner" />
          <div className="portal-core" />
        </div>
      </div>

      <div className="section-content contact-content">
        <span className="eyebrow contact-reveal">05 / COSMIC PORTAL</span>

        <h2 className="contact-reveal">
          Let&apos;s Build <span>Your Universe.</span>
        </h2>

        <p className="contact-reveal">
          Ready to launch an unforgettable 2027 digital experience, e-commerce
          flagship, or interactive brand world? Step through the portal.
        </p>

        <div className="contact-actions contact-reveal">
          <MagneticButton
            as="a"
            href={`mailto:${email}`}
            className="contact-button primary-portal-btn"
          >
            <Mail size={16} aria-hidden="true" />
            <span>INITIATE COLLABORATION</span>
          </MagneticButton>

          <MagneticButton
            as="button"
            type="button"
            className="contact-button secondary-portal-btn"
            onClick={handleCopyEmail}
          >
            {copied ? (
              <>
                <Check size={16} aria-hidden="true" />
                <span>EMAIL COPIED</span>
              </>
            ) : (
              <>
                <Copy size={16} aria-hidden="true" />
                <span>COPY {email.toUpperCase()}</span>
              </>
            )}
          </MagneticButton>
        </div>

        <div className="social-constellation contact-reveal">
          <a
            href="#projects"
            className="social-pill"
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>STUDIO ARCHIVE</span>
          </a>
          <a
            href="https://umerestate.pk"
            target="_blank"
            rel="noopener noreferrer"
            className="social-pill"
          >
            <Globe size={13} aria-hidden="true" />
            <span>LIVE CLIENT WORK</span>
          </a>
        </div>
      </div>

      <footer className="site-footer">
        <span>HANIA DEV — 2027 GALAXY PORTFOLIO</span>
        <span>DESIGNED &amp; ENGINEERED IN SPACE</span>
        <a href="#hero">BACK TO ORIGIN ↑</a>
      </footer>
    </section>
  );
};

export default Contact;
