import "../css/ExtensionModal.css";
import { DOWNLOAD_URL, EXTENSION_STORE_URL } from "../config";

export default function ExtensionModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="ext-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="ext-modal" role="dialog" aria-modal="true">
        <h2>Your download is starting. One more step!</h2>
        <p className="ext-lead">
        Sunset Uploader needs a free Chrome extension to work. The desktop app
        can't click Post for you without it.
        </p>

        <ol className="ext-steps">
        <li>
            <strong>Add the Chrome extension.</strong>
            <span>Click "Add to Chrome" on the page that opens.</span>
            <a href={EXTENSION_STORE_URL} target="_blank" rel="noopener noreferrer"
            className="ext-btn ext-btn--primary">
            Get the extension
            </a>
        </li>
        <li>
            <strong>Install the app.</strong>
            <span>Run the installer, then log in to TikTok and Instagram in Chrome.</span>
            <a href={DOWNLOAD_URL} className="ext-btn">Download didn't start? Click here</a>
        </li>
        </ol>

        <button className="ext-close" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}