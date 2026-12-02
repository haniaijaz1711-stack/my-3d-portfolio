import { useRef } from "react";

const MagneticButton = ({
  as = "button",
  className = "",
  children,
  strength = 0.28,
  onClick,
  ...props
}) => {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;

    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;

    el.style.transform = `translate3d(${relX * strength}px, ${relY * strength}px, 0)`;
    el.style.setProperty("--ripple-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--ripple-y", `${e.clientY - rect.top}px`);
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "translate3d(0, 0, 0)";
  };

  const Component = as;

  return (
    <Component
      ref={ref}
      className={`magnetic-btn ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      {...props}
    >
      <span className="btn-ripple" aria-hidden="true" />
      <span className="btn-label">{children}</span>
    </Component>
  );
};

export default MagneticButton;
