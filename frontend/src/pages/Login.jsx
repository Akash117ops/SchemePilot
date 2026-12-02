
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  LockKeyhole,
  Mail,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../services/api";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const registrationSuccess =
    location.state?.registrationSuccess || "";

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setServerError("Please enter your email and password.");
      return;
    }

    setServerError("");
    setIsLoading(true);

    try {
      const data = await loginUser(normalizedEmail, password);

      if (!data?.access_token) {
        throw new Error("Login failed. Please try again.");
      }

      await login(data.access_token);

      navigate("/dashboard", {
        replace: true,
        state: null,
      });
    } catch (error) {
      setServerError(
        error.message || "Invalid email or password."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleFieldChange = (setter) => (event) => {
    setter(event.target.value);

    if (serverError) {
      setServerError("");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-background-glow glow-one" />
      <div className="auth-background-glow glow-two" />

      <Link to="/" className="auth-back">
        <ArrowLeft size={17} />
        Back to home
      </Link>

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="auth-brand">
          <div className="logo-mark">
            <Sparkles size={18} />
          </div>

          <span>SchemePilot</span>
        </div>

        <div className="auth-heading">
          <h1>Welcome back</h1>
          <p>
            Login to continue discovering government schemes.
          </p>
        </div>

        {registrationSuccess && (
          <div
            className="auth-server-success"
            role="status"
          >
            {registrationSuccess}
          </div>
        )}

        {serverError && (
          <div
            className="auth-server-error"
            role="alert"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email address</label>

            <div className="input-wrapper">
              <Mail size={18} />

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={handleFieldChange(setEmail)}
                autoComplete="email"
                maxLength={254}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <div className="input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={handleFieldChange(setPassword)}
                autoComplete="current-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="sp-button sp-button-primary sp-button-full"
            disabled={isLoading || !email.trim() || !password}
          >
            {isLoading ? "Logging in..." : "Login"}

            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/register">Create an account</Link>
        </p>
      </motion.div>
    </div>
  );
}

export default Login;
