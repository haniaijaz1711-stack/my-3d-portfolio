import { useEffect, useState } from "react";

const GalaxyLoader = ({ ready }) => {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      setHidden(true);
    }, 650);
    return () => clearTimeout(timer);
  }, [ready]);

  if (hidden) return null;

  return (
    <div
      className={`galaxy-loader ${ready ? "is-exiting" : ""}`}
      aria-hidden={ready}
    >
      <div className="loader-core">
        <div className="loader-ring ring-a" />
        <div className="loader-ring ring-b" />
        <div className="loader-planet" />
      </div>
      <div className="loader-brand">
        HANIA <span>DEV</span>
      </div>
      <div className="loader-caption">INITIALIZING COSMIC UNIVERSE</div>
    </div>
  );
};

export default GalaxyLoader;
