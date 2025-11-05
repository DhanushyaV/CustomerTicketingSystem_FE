import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container text-center d-flex flex-column justify-content-center align-items-center">
      <h1 className="hero-title">
        <span className="highlight">HelpDesk+</span> – Customer Support Ticketing System
      </h1>

      <p className="hero-subtext">
        Streamline your support workflow — Manage, Track, and Resolve tickets efficiently with{" "}
        <strong>CSTS</strong>.
      </p>

      <div className="d-flex gap-3 mt-4">
        <button className="btn btn-light btn-custom" onClick={() => navigate("/login")}>
          Login
        </button>
        <button className="btn btn-outline-light btn-custom" onClick={() => navigate("/register")}>
          Register
        </button>
      </div>

      <footer className="footer">
        © 2025 CSTS HelpDesk+ | Empowering Smart Customer Support
      </footer>
    </div>
  );
}
