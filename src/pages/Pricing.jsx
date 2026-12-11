import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/pricing.css";
import { getMe } from "../services/api";
import { STRIPE_PAYMENT_LINK, STRIPE_PORTAL_LINK, CONTACT_EMAIL } from "../config";

function PricingPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState(null);

  useEffect(() => {
    getMe().then(setMe);
  }, []);

  const isPro = me?.plan === "pro";

  const upgrade = () => {
    if (!me) {
      navigate("/register");
      return;
    }
    const url = new URL(STRIPE_PAYMENT_LINK);
    url.searchParams.set("client_reference_id", String(me.id));
    if (me.email) url.searchParams.set("prefilled_email", me.email);
    // window.open so the desktop app sends this to the real browser
    window.open(url.toString(), "_blank", "noopener");
  };

  return (
    <section id="pricing" className="pricing-section">
      <h2>Pricing</h2>
      <div className="pricing-container">

        {/* Free */}
        <div className="pricing-card">
          <h3>Free</h3>
          <p className="price">$0</p>
          <ul>
            <li>5 uploads per week</li>
            <li>Instagram, TikTok, and X (beta)</li>
            <li>10 AI caption generations per month <span className="coming">(coming soon)</span></li>
          </ul>
          {me ? (
            <button disabled>{isPro ? "Included" : "Current plan"}</button>
          ) : (
            <Link to="/register"><button>Get started free</button></Link>
          )}
        </div>

        {/* Pro */}
        <div className="pricing-card highlighted">
          <span className="pricing-badge">Most popular</span>
          <h3>Pro</h3>
          <p className="price">$6.99<small>/month</small></p>
          <ul>
            <li>Unlimited uploads (fair use)</li>
            <li>All supported platforms</li>
            <li>300 AI caption generations per month <span className="coming">(coming soon)</span></li>
            <li>Email support</li>
          </ul>
          {isPro ? (
            STRIPE_PORTAL_LINK ? (
              <a href={STRIPE_PORTAL_LINK} target="_blank" rel="noopener noreferrer" className="contact-button">
                Manage subscription
              </a>
            ) : (
              <button disabled>You're on Pro</button>
            )
          ) : STRIPE_PAYMENT_LINK ? (
            <button onClick={upgrade}>{me ? "Upgrade to Pro" : "Sign up to upgrade"}</button>
          ) : (
            <button disabled>Coming soon</button>
          )}
        </div>

        {/* Teams */}
        <div className="pricing-card">
          <h3>Teams</h3>
          <p className="price">Contact us</p>
          <ul>
            <li>Built for campaigns and agencies</li>
            <li>Multiple accounts and seats</li>
            <li>Priority support and invoicing</li>
          </ul>
          <a href={`mailto:${CONTACT_EMAIL}`} className="contact-button">
            Contact us
          </a>
        </div>

      </div>
      <p className="pricing-note">
        Plans and limits may change while Sunset is in beta. Cancel anytime.
      </p>
    </section>
  );
}

export default PricingPage;