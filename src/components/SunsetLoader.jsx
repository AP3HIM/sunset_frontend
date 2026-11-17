import { useState, useEffect } from "react";
import "../css/SunsetLoader.css";

const MESSAGES = [
  "Dotting our i's and crossing our t's...",
  "The sun is setting...",
  "The moon is coming out...",
  "The stars are shining...",
  "Entering our spaceship...",
  "Fueling our rocket...",
  "Waking up our servers...",
  "Take off soon...",
];

export default function SunsetLoader({ title = "Creating your account" }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setI((n) => Math.min(n + 1, MESSAGES.length - 1)),
      3500
    );
    return () => clearInterval(t);
  }, []);

  return (
    <div className="sl-overlay" role="status" aria-live="polite">
      <div className="sl-card">
        <div className="sl-scene">
          <div className="sl-star sl-star--1" />
          <div className="sl-star sl-star--2" />
          <div className="sl-star sl-star--3" />
          <div className="sl-sun" />
          <div className="sl-moon" />
          <div className="sl-horizon" />
        </div>
        <h3>{title}</h3>
        <p key={i} className="sl-msg">{MESSAGES[i]}</p>
        <p className="sl-sub">
          The first sign-up can take up to a minute. Please don't close this page.
        </p>
      </div>
    </div>
  );
}