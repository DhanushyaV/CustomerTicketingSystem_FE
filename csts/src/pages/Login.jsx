import React, { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post("http://localhost:5065/api/Auth/login", {
  email,
  password,
});

      if (response.data.token) {
  login(response.data);
  const role = response.data.user.role;

  if (role === "Admin") navigate("/admin-dashboard");
  else if (role === "SupportAgent") navigate("/agent-dashboard");
  else navigate("/customer-dashboard");
}



    } catch (err) {
      setError("Login failed. Please try again.");
    }
  };

  return (
    <div className="login-container">
      {/* Left: Login Form */}
      <div className="login-form">
        <h2 className="text-center mb-3">Welcome Back!</h2>
        <p className="text-muted text-center mb-4">
          Login to continue to <strong>HelpDesk+</strong>
          <div className="text-center mt-3">
  <button
    onClick={() => navigate("/")}
    className="btn btn-outline-primary"
    style={{ borderRadius: "20px", padding: "8px 20px", fontWeight: "500" }}
  >
    ← Back to Home
  </button>
</div>
        </p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <button type="submit" className="btn btn-primary w-100 mt-2">
            Login
          </button>
        </form>

        <p className="mt-3 text-center">
          Don’t have an account?{" "}
          <Link to="/register" className="link-text">
            Sign up here
          </Link>
        </p>
      </div>
      

      {/* Right: Banner */}
      <div className="login-banner">
        <div className="banner-content">
          <h1>Ticketing System</h1>
          <p>Empowering smarter support — one ticket at a time.</p>
        </div>
      </div>
    </div>
  );
}
