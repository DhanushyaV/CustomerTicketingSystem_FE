import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./dashboards/AdminDashboard_temp";
import AgentDashboard from "./dashboards/AgentDashboard";
import CustomerDashboard from "./dashboards/CustomerDashboard";
import { AuthContext } from "./context/AuthContext";

export default function App() {
  const { user } = useContext(AuthContext);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Role-based dashboard routes */}
      <Route
        path="/admin-dashboard"
        element={
          user?.role === "Admin" ? (
            <AdminDashboard />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/agent-dashboard"
        element={
          user?.role === "SupportAgent" ? (
            <AgentDashboard />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/customer-dashboard"
        element={
          user?.role === "Customer" ? (
            <CustomerDashboard />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      
    </Routes>
  );
}
