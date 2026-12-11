import "../css/login.css";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { register } from "../services/api";
import HelpButton from "../components/HelpButton";
import SunsetLoader from "../components/SunsetLoader";

const USERNAME_RE = /^[A-Za-z0-9_#]+$/;

const validate = ({ username, password }) => {
  if (!USERNAME_RE.test(username))
    return "Username can only use letters, numbers, underscores, and #.";
  if (!/[A-Z]/.test(password)) return "Password needs an uppercase letter.";
  if (!/\d/.test(password)) return "Password needs a number.";
  if (!/[^A-Za-z0-9]/.test(password))
    return "Password needs a special character (! @ # $ % ^ & *).";
  return null;
};

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  useEffect(() => {
      // wake the Render backend; any request works, even a 404
      fetch("https://sunset-backend.onrender.com/", { mode: "no-cors" }).catch(() => {});
    }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      toast.error("Passwords do not match.");
      return;
    }

    const problem = validate(formData);
    if (problem) {
      setError(problem);
      toast.error(problem);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      setDone(true);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="login-page">
        <div className="login-glass">
          <h2>Check your email</h2>
          <p>
            We sent a verification link to <strong>{formData.email}</strong>.
          </p>
          <p style={{ opacity: 0.8 }}>
            Click the link, then come back and log in. Can't find it? Check your
            spam folder.
          </p>
          <button type="button" onClick={() => navigate("/login")}>
            I verified, take me to login
          </button>
        </div>
        <HelpButton />
      </div>
    );
  }

  return (
    <div className="login-page">
      <form className="login-glass" onSubmit={handleSubmit}>
        <h2>Create Account</h2>
        <div className="input-group">
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
          />
        </div>
        <p style={{ fontSize: "0.8rem", opacity: 0.75, margin: "0 0 8px" }}>
          Username: letters, numbers, underscores, and # only.
        </p>
        <div className="input-group">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="input-group">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <button
            type="button"
            className="toggle-btn"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        <p style={{ fontSize: "0.8rem", opacity: 0.75, margin: "0 0 8px" }}>
          Password: 1 uppercase letter, 1 number, 1 special character.
        </p>
        <div className="input-group">
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
          <button
            type="button"
            className="toggle-btn"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {error && (
          <p style={{ color: "#ff6b6b", fontSize: "0.9rem" }}>{error}</p>
        )}
        <button type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>
        <p style={{ fontSize: "0.9rem", marginTop: 12 }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
      <HelpButton />
      {submitting && <SunsetLoader />}
    </div>
  );
}

export default Register;