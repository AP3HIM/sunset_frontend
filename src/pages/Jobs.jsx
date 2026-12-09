import { useState } from "react";
import "../css/login.css";

const FORM_URL = "https://formspree.io/f/maejqwvl"; // Formspree form endpoint

const ROLES = [
  "Growth & community",
  "Creator outreach",
  "QA / testing",
  "Video editing & content",
  "Frontend / backend development",
];

export default function Jobs() {
  const [status, setStatus] = useState("idle"); // idle | sending | done | error

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    if (form._gotcha.value) return; // honeypot: bots fill this in
    setStatus("sending");
    try {
      const res = await fetch(FORM_URL, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      setStatus(res.ok ? "done" : "error");
      if (res.ok) form.reset();
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div className="login-page">
        <div className="login-glass">
          <h2>Thanks for applying!</h2>
          <p>We'll be in touch soon. In the meantime, try Sunset Uploader yourself at sunsetuploader.com.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <form className="login-glass" onSubmit={handleSubmit}>
        <h2>Join the team</h2>
        <p style={{ opacity: 0.8, fontSize: "0.9rem" }}>
          Sunset Uploader is a student-built project. Tell us what you'd like to work on.
        </p>
        <div className="input-group">
          <input name="name" placeholder="Your name" required />
        </div>
        <div className="input-group">
          <input type="email" name="email" placeholder="Email" required />
        </div>
        <div className="input-group">
          <select name="role" required defaultValue="">
            <option value="" disabled>Role you're interested in</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        <div className="input-group">
          <input name="link" placeholder="LinkedIn or portfolio link" />
        </div>
        <div className="input-group">
          <textarea name="message" rows={4} placeholder="Why are you interested?" required />
        </div>
        <input type="text" name="_gotcha" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />
        {status === "error" && (
          <p style={{ color: "#ff6b6b", fontSize: "0.9rem" }}>
            Something went wrong. Please try again.
          </p>
        )}
        <button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Apply"}
        </button>
      </form>
    </div>
  );
}