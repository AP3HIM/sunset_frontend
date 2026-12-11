import "../css/Jobs.css";

export default function Thanks() {
  return (
    <div className="jobs-page">
      <div className="jobs-wrap">
        <div className="jobs-card jobs-success">
          <div className="jobs-check">✓</div>
          <h2>Payment received. Thank you!</h2>
          <p>Your upgrade is being applied. This usually takes a few seconds.</p>
          <p className="jobs-muted">
            If you don't see Pro features in the app right away, log out and back
            in. You can manage or cancel your subscription anytime.
          </p>
          <a href="/" className="jobs-submit jobs-link-btn">Back to Sunset</a>
        </div>
      </div>
    </div>
  );
}