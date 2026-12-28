
import { useState } from "react";
import piggyImage from "../assets/piggy-bank.png";
import "./Login.css";

const Login = ({ onLogin, onShowRegister, initialEmail = "" }) => {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      onLogin(data.user);

    } catch (err) {
      setError(
        err.message || "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-illustration">
          <img src={piggyImage} alt="Piggy bank and savings" />
        </div>

        <div className="login-form-section">

          <div className="brand">
            <div className="brand-icon">↗</div>
            <h1>Personal Finance Tracker</h1>
            <p>Track • Plan • Grow</p>
          </div>

          <div className="form-heading">
            <h2>Welcome back!</h2>
            <p>Login to your account</p>
          </div>

          <form onSubmit={handleLogin}>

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
                placeholder="Enter Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                required
              />
            </div>

            {error && (
              <p className="error-message">{error}</p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
              {!loading && <span>→</span>}
            </button>

          </form>

          <p className="auth-switch">
            Don't have an account?
            <button
              type="button"
              onClick={onShowRegister}
            >
              Create Account
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};

export default Login;
