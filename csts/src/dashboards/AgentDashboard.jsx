import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import "./AgentDashboard.css";

export default function AgentDashboard() {
  const { token, user, logout } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({
    New: 0,
    Assigned: 0,
    InProgress: 0,
    Resolved: 0,
    Closed: 0,
  });

  const API_BASE = "http://localhost:5065/api";

  // ------------------------ FETCH DATA ------------------------
  useEffect(() => {
    fetchAssignedTickets();
  }, []);

  const fetchAssignedTickets = async () => {
    try {
      const res = await axios.get(`${API_BASE}/Ticket/assigned`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data.data || res.data || [];

      setTickets(data);

      // Count tickets by status
      const statusCount = {
        New: 0,
        Assigned: 0,
        InProgress: 0,
        Resolved: 0,
        Closed: 0,
      };
      data.forEach((t) => {
        if (statusCount[t.status] !== undefined) statusCount[t.status]++;
      });
      setStats(statusCount);
    } catch (err) {
      console.error("Failed to load assigned tickets:", err);
      alert("⚠️ Failed to load your assigned tickets.");
    }
  };

  // ------------------------ VIEW COMMENTS ------------------------
  const viewComments = async (ticketId) => {
    try {
      const res = await axios.get(`${API_BASE}/Comment/${ticketId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const comments = res.data.data || res.data || [];
      if (comments.length === 0) {
        alert("No comments for this ticket.");
        return;
      }
      const msg = comments
        .map(
          (c) =>
            `💬 ${c.message}\n👤 User: ${c.userId}\n🕒 ${new Date(
              c.createdDate
            ).toLocaleString()}`
        )
        .join("\n\n");
      alert(`🗨️ Comments for Ticket #${ticketId}\n\n${msg}`);
    } catch (err) {
      console.error("Error fetching comments:", err);
      alert("Failed to load comments.");
    }
  };

  // ------------------------ ADD COMMENT ------------------------
  const addComment = async (ticketId) => {
    const message = prompt("Enter your comment:");
    if (!message) return;

    try {
      await axios.post(
        `${API_BASE}/Comment`,
        {
          ticketId,
          userId: user.userId,
          message,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Comment added successfully!");
    } catch (err) {
      console.error("Error adding comment:", err);
      alert("Failed to add comment.");
    }
  };

  // ------------------------ UPDATE STATUS ------------------------
  const updateStatus = async (ticketId) => {
    const newStatus = prompt(
      "Enter new status (New / Assigned / InProgress / Resolved / Closed):"
    );
    if (!newStatus) return;

    try {
      await axios.put(
        `${API_BASE}/Ticket/${ticketId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ Ticket #${ticketId} updated to ${newStatus}`);
      fetchAssignedTickets();
    } catch (err) {
      console.error("Error updating ticket:", err);
      alert("Failed to update ticket status.");
    }
  };

  const COLORS = ["#3498db", "#f39c12", "#9b59b6", "#2ecc71", "#e74c3c"];

  // ------------------------ JSX ------------------------
  return (
    <div className="agent-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <h1>Welcome, {user?.name} 👋</h1>
        <p>Your Agent Dashboard — Track and Resolve Assigned Tickets</p>
        <button className="logout-btn" onClick={logout}>
          🚪 Logout
        </button>
      </header>

      {/* Tabs */}
      <div className="dashboard-tabs">
        <button className="tab active" onClick={fetchAssignedTickets}>
          🧾 My Assigned Tickets
        </button>
        <button className="tab refresh" onClick={fetchAssignedTickets}>
          🔄 Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        {Object.entries(stats).map(([key, value], i) => (
          <div key={i} className="card">
            <h5>{key}</h5>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-container">
        <div className="chart-box">
          <h5>Tickets by Status</h5>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={Object.entries(stats).map(([name, value]) => ({ name, value }))}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3498db" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-box">
          <h5>Status Distribution</h5>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={Object.entries(stats).map(([name, value]) => ({
                  name,
                  value,
                }))}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {Object.entries(stats).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="table-container">
        <h4>🎯 Assigned Tickets</h4>
        <table className="styled-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Created By</th>
              <th>Created Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tickets.length > 0 ? (
              tickets.map((t) => (
                <tr key={t.ticketId}>
                  <td>{t.ticketId}</td>
                  <td>{t.title}</td>
                  <td>{t.status}</td>
                  <td>{t.priority}</td>
                  <td>{t.createdById}</td>
                  <td>{new Date(t.createdDate).toLocaleDateString()}</td>
                  <td>
                    <button className="btn-view" onClick={() => viewComments(t.ticketId)}>
                      💬 View
                    </button>
                    <button className="btn-add" onClick={() => addComment(t.ticketId)}>
                      ➕ Comment
                    </button>
                    <button className="btn-update" onClick={() => updateStatus(t.ticketId)}>
                      ⚙️ Update
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center">
                  No assigned tickets found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
