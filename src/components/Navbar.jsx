import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { id: "hero", label: "Origin" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

const Navbar = ({ activeSection, scrollProgress, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className={`navbar-shell ${scrolled ? "is-scrolled" : ""}`}>
      <div
        className="scroll-progress-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
        aria-hidden="true"
      />

      <nav className="navbar" aria-label="Primary Navigation">
        <a
          href="#hero"
          className="logo"
          onClick={(e) => handleLinkClick(e, "hero")}
        >
          HANIA <span>DEV</span>
        </a>

        <ul className="nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`nav-link ${
                  activeSection === item.id ? "is-active" : ""
                }`}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                <span className="nav-indicator" aria-hidden="true" />
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <div className="nav-status">
            <span className="status-dot" aria-hidden="true" />
            <span>AVAILABLE 2027</span>
          </div>

          <button
            type="button"
            className="nav-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <div className={`mobile-drawer ${menuOpen ? "is-open" : ""}`}>
        <ul>
          {NAV_ITEMS.map((item, index) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={activeSection === item.id ? "is-active" : ""}
                onClick={(e) => handleLinkClick(e, item.id)}
              >
                <span className="mobile-index">0{index + 1}</span>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
};

export default Navbar;
