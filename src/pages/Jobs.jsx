import { useState } from "react";
import "../css/Jobs.css";

const FORM_URL = "https://formspree.io/f/maejqwvl"; // Formspree endpoint for job applications

const ROLES = [
  { value: "Growth & community", desc: "Help us find and onboard creators" },
  { value: "Creator outreach", desc: "DM, email, and build relationships" },
  { value: "QA / testing", desc: "Break things so users don't have to" },
  { value: "Video & content", desc: "Edit demos, shorts, and posts" },
  { value: "Development", desc: "React, Django, Electron, automation" },
];

const PERKS = [
  "Work on a real product with real users",
  "Flexible and remote, around your classes",
  "Something concrete to show on your resume",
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
      if (res.ok) {
        form.reset();
        setStatus("done");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div className="jobs-page">
        <div className="jobs-wrap">
          <div className="jobs-card jobs-success">
            <div className="jobs-check">✓</div>
            <h2>Application sent!</h2>
            <p>Thanks for applying. We'll get back to you soon.</p>
            <p className="jobs-muted">
              While you wait, try Sunset Uploader yourself. It's the best way to see what we're building.
            </p>
            <a href="/" className="jobs-submit jobs-link-btn">Back to Sunset</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="jobs-page">
      <div className="jobs-wrap">
        <header className="jobs-header">
          <span className="jobs-eyebrow">We're hiring students</span>
          <h1>
            Help us build <em>Sunset.</em>
          </h1>
          <p className="jobs-lead">
            Sunset Uploader is a student-built tool that lets creators post to
            TikTok and Instagram in one click. Pick what you'd like to work on.
          </p>
          <ul className="jobs-perks">
            {PERKS.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </header>

        <form className="jobs-card" onSubmit={handleSubmit}>
          <div className="jobs-row">
            <div className="jobs-field">
              <label htmlFor="jobs-name">Name</label>
              <input id="jobs-name" name="name" placeholder="Jane Doe" required />
            </div>
            <div className="jobs-field">
              <label htmlFor="jobs-email">Email</label>
              <input id="jobs-email" type="email" name="email" placeholder="you@school.edu" required />
            </div>
          </div>

          <div className="jobs-field">
            <span className="jobs-label">What interests you?</span>
            <div className="jobs-roles">
              {ROLES.map((r, i) => (
                <label key={r.value} className="jobs-role">
                  <input type="radio" name="role" value={r.value} required={i === 0} />
                  <span className="jobs-role-body">
                    <strong>{r.value}</strong>
                    <small>{r.desc}</small>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="jobs-field">
            <label htmlFor="jobs-link">
              LinkedIn or portfolio <span className="jobs-optional">(optional)</span>
            </label>
            <input id="jobs-link" name="link" placeholder="linkedin.com/in/you" />
          </div>

          <div className="jobs-field">
            <label htmlFor="jobs-message">Why are you interested?</label>
            <textarea
              id="jobs-message"
              name="message"
              rows={4}
              placeholder="A sentence or two about you and what you'd like to do"
              required
            />
          </div>

          <input type="text" name="_gotcha" className="jobs-hp" tabIndex={-1} autoComplete="off" />

          {status === "error" && (
            <p className="jobs-error">Something went wrong. Please try again.</p>
          )}

          <button type="submit" className="jobs-submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send application"}
          </button>
        </form>
      </div>
    </div>
  );
}