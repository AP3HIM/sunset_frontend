import { useState } from "react";
import "../css/ExtensionModal.css";

export default function HelpButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="How does this work?"
        style={{
          position: "fixed", right: 20, bottom: 20, width: 48, height: 48,
          borderRadius: "50%", border: "none", cursor: "pointer", zIndex: 1500,
          fontSize: 22, fontWeight: 800, color: "#1a1425",
          background: "linear-gradient(90deg, #ff7e5f, #feb47b)",
        }}
      >?</button>

      {open && (
        <div className="ext-overlay" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="ext-modal" role="dialog" aria-modal="true">
            <h2>How Sunset Uploader works</h2>
            <ol className="ext-steps">
              <li><strong>Create an account.</strong><span>Use a real email. You'll need to verify it.</span></li>
              <li><strong>Verify your email.</strong><span>Open the email we send you and click the link. Check spam if it's not there.</span></li>
              <li><strong>Log in.</strong><span>Use the username and password you just made.</span></li>
              <li><strong>Add the Chrome extension.</strong><span>It's free, and the app won't work without it.</span></li>
              <li><strong>Install the Windows app.</strong><span>If Windows says "protected your PC", click More info, then Run anyway.</span></li>
            </ol>
            <button className="ext-close" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}