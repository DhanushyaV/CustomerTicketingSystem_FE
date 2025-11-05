import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Customer");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await axios.post("http://localhost:5065/api/Auth/register", {
  name,
  email,
  password,
  role,
});


      if (response.status === 201) {
        setSuccess("Registration successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError(err.response?.data || "Something went wrong. Try again.");
    }
  };

  return (
    <div className="register-container">
      {/* Left: Registration form */}
      <div className="register-form">
        <h2 className="text-center mb-3">Create Your Account</h2>
        <p className="text-muted text-center mb-4">Join the HelpDesk+ community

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
            <label>Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label>Role</label>
            <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="Customer">Customer</option>
              <option value="SupportAgent">Support Agent</option>
            </select>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <button type="submit" className="btn btn-primary w-100 mt-2">
            Register
          </button>
        </form>

        <p className="mt-3 text-center">
          Already registered?{" "}
          <Link to="/login" className="link-text">
            Login here
          </Link>
        </p>
      </div>
        

      {/* Right: Illustration */}
      <div className="register-banner">
        <div className="banner-content">
          <h1>Ticketing System</h1>
          <p>Empowering smarter support — one ticket at a time.</p>
        </div>
      </div>
      
    </div>
    
  );
}
