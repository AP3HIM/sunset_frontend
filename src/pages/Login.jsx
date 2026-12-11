import "../css/login.css";
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { login } from "../services/api";
import SunsetLoader from "../components/SunsetLoader";
import HelpButton from "../components/HelpButton";

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // wake the Render backend; any request works, even a 404
    fetch("https://sunset-backend.onrender.com/", { mode: "no-cors" }).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await login(formData);
      localStorage.setItem("authToken", data.access);
      window.dispatchEvent(new Event("storage"));
      toast.success("Login successful!");
      navigate("/upload");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-glass">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input type="text" name="username" placeholder="Username"
              value={formData.username} onChange={handleChange} required />
          </div>
          <div className="input-group">
            <input type={showPassword ? "text" : "password"} name="password"
              placeholder="Password" value={formData.password}
              onChange={handleChange} required />
            <button type="button" className="toggle-btn"
              onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && <p style={{ color: "#ff6b6b", fontSize: "0.9rem" }}>{error}</p>}
          <button type="submit" disabled={submitting}>Login</button>
        </form>
        <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
          <Link to="/register">Don't have an account? Sign up here</Link>
        </p>
      </div>
      <HelpButton />
      {submitting && <SunsetLoader title="Logging you in" />}
    </div>
  );
}

export default Login;