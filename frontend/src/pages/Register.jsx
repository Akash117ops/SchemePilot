
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LockKeyhole,
  Mail,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { registerUser } from "../services/api";

import { useAuth } from "../context/AuthContext";

const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty",
  "qwerty123",
  "admin123",
  "welcome123",
  "letmein",
  "iloveyou",
  "abc123",
  "11111111",
  "00000000",
]);

function Register() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      valid: /\d/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9]/.test(password),
    },
    {
      label: "Not a commonly used password",
      valid:
        password.length > 0 &&
        !COMMON_PASSWORDS.has(password.toLowerCase()),
    },
  ];

  const passwordIsCommon = COMMON_PASSWORDS.has(
    password.toLowerCase()
  );

  const passwordIsValid =
    password.length > 0 &&
    passwordRules.every((rule) => rule.valid);

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const clearServerError = () => {
    if (serverError) {
      setServerError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading || !passwordIsValid || !passwordsMatch) {
      return;
    }

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail) {
      setServerError("Please enter your name and email address.");
      return;
    }

    setServerError("");
    setIsLoading(true);

    try {
      await registerUser({
        full_name: trimmedName,
        email: normalizedEmail,
        password,
      });

      navigate("/login", {
        state: {
          registrationSuccess:
            "Account created successfully. Please login.",
        },
      });
    } catch (error) {
      setServerError(
        error.message || "Registration failed. Please try again."
      );
    } finally {
      setIsLoading(false);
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
        className="auth-card register-card"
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
          <h1>Create your account</h1>
          <p>
            Start discovering government schemes relevant to you.
          </p>
        </div>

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
            <label htmlFor="full-name">Full name</label>

            <div className="input-wrapper">
              <User size={18} />

              <input
                id="full-name"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(event) => {
                  setFullName(event.target.value);
                  clearServerError();
                }}
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="register-email">
              Email address
            </label>

            <div className="input-wrapper">
              <Mail size={18} />

              <input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearServerError();
                }}
                autoComplete="email"
                maxLength={254}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="register-password">
              Password
            </label>

            <div
              className={`input-wrapper ${
                password && !passwordIsValid
                  ? "input-error"
                  : ""
              } ${
                passwordIsValid ? "input-success" : ""
              }`}
            >
              <LockKeyhole size={18} />

              <input
                id="register-password"
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearServerError();
                }}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="password-requirements">
              {passwordRules.map((rule) => (
                <div
                  className={`password-rule ${
                    rule.valid ? "valid" : ""
                  }`}
                  key={rule.label}
                >
                  {rule.valid ? (
                    <Check size={14} />
                  ) : (
                    <X size={14} />
                  )}

                  <span>{rule.label}</span>
                </div>
              ))}
            </div>

            {passwordIsCommon && (
              <p className="field-error">
                This password is too common. Please choose a
                stronger password.
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password">
              Confirm password
            </label>

            <div
              className={`input-wrapper ${
                confirmPassword && !passwordsMatch
                  ? "input-error"
                  : ""
              } ${
                passwordsMatch ? "input-success" : ""
              }`}
            >
              <LockKeyhole size={18} />

              <input
                id="confirm-password"
                type="password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearServerError();
                }}
                autoComplete="new-password"
                required
              />
            </div>

            {confirmPassword && !passwordsMatch && (
              <p className="field-error">
                Passwords do not match.
              </p>
            )}

            {passwordsMatch && (
              <p className="field-success">
                Passwords match.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="sp-button sp-button-primary sp-button-full"
            disabled={
              !passwordIsValid ||
              !passwordsMatch ||
              !fullName.trim() ||
              !email.trim() ||
              isLoading
            }
          >
            {isLoading ? "Creating account..." : "Create Account"}

            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="auth-switch register-switch">
          Already have an account?{" "}
          <Link to="/login">Login</Link>
        </p>
      </motion.div>
    </div>
  );
}

export default Register;
