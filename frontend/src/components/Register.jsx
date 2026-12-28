
import { useState } from "react";
import piggyImage from "../assets/piggy-bank.png";
import "./Register.css";

const Register = ({ onShowLogin, onRegistered }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
            confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setSuccess("Account created successfully!");

      // Return to login with the registered email
      setTimeout(() => {
        onRegistered(email.trim());
      }, 1000);

    } catch (err) {
      setError(err.message || "Unable to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card register-card">

        <div className="login-illustration">
          <img src={piggyImage} alt="Piggy bank and savings" />
        </div>

        <div className="login-form-section register-form-section">

          <div className="brand">
            <div className="brand-icon">↗</div>
            <h1>Personal Finance Tracker</h1>
            <p>Track • Plan • Grow</p>
          </div>

          <div className="form-heading">
            <h2>Create Account</h2>
            <p>Start managing your finances today</p>
          </div>

          <form onSubmit={handleRegister}>

            <div className="input-group">
              <span className="input-icon">♙</span>
              <input
                type="text"
                placeholder="Enter Full Name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError("");
                }}
                required
              />
            </div>

            <div className="input-group">
              <span className="input-icon">✉</span>
              <input
                type="email"
                placeholder="Enter Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                required
              />
            </div>

            <div className="input-group">
              <span className="input-icon">♙</span>
              <input
                type="password"
                placeholder="Create Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                minLength={8}
                required
              />
            </div>

            <div className="input-group">
              <span className="input-icon">♙</span>
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError("");
                }}
                required
              />
            </div>

            <p className="password-hint">
              Password must contain 8 characters, uppercase,
              lowercase, number and special character.
            </p>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {success && (
              <p className="success-message">{success}</p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Register"}
              {!loading && <span>→</span>}
            </button>

          </form>

          <p className="auth-switch">
            Already have an account?
            <button
              type="button"
              onClick={onShowLogin}
            >
              Login
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Register;
