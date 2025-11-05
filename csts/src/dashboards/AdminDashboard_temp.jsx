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
import "./AdminDashboard.css";

export default function AdminDashboard() {
  const { token, user } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    New: 0,
    Assigned: 0,
    InProgress: 0,
    Resolved: 0,
    Closed: 0,
  });
  const [activeTab, setActiveTab] = useState("tickets");

  const API_BASE = "http://localhost:5065/api";

  // ------------------------ FETCH DATA ------------------------
  useEffect(() => {
    fetchTickets();
    fetchUsers();
  }, []);

  const fetchTickets = async () => {
    try {
      const res = await axios.get(`${API_BASE}/Ticket`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data.data || [];
      setTickets(data);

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
      console.error("Error fetching tickets:", err);
    }
  };

  const fetchUsers = async (pageNumber = 1, pageSize = 5) => {
    try {
      const res = await axios.get(`${API_BASE}/User`, {
        params: { pageNumber, pageSize },
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.data) setUsers(res.data.data);
      else setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  // ------------------------ VIEW USER DETAILS ------------------------
  const viewUserDetails = async (id) => {
    try {
      const res = await axios.get(`${API_BASE}/User/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const u = res.data;
      alert(
        `👤 Name: ${u.name}\n📧 Email: ${u.email}\n🎭 Role: ${u.role}\n⚙️ Status: ${
          u.isActive ? "Active ✅" : "Inactive ❌"
        }`
      );
    } catch (err) {
      console.error("Error fetching user details:", err);
      alert("Failed to fetch user details");
    }
  };

  // ------------------------ TOGGLE USER STATUS ------------------------
  const toggleUserStatus = async (id, currentStatus) => {
    try {
      await axios.put(
        `${API_BASE}/User/${id}/status`,
        {},
        {
          params: { isActive: !currentStatus },
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.userId === id ? { ...u, isActive: !currentStatus } : u
        )
      );
    } catch (err) {
      console.error("Failed to update user status:", err);
      alert("Failed to update user status");
    }
  };

  // ------------------------ VIEW COMMENTS ------------------------
  const viewTicketComments = async (ticketId) => {
    try {
      const res = await axios.get(`${API_BASE}/Comment/${ticketId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const comments = res.data.data || res.data || [];
      if (comments.length === 0) {
        alert("No comments found for this ticket.");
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
      alert("Failed to fetch comments");
    }
  };

  // ------------------------ ASSIGN TICKET ------------------------
  const assignTicketToAgent = async (ticketId) => {
    const agentId = prompt("Enter Agent ID to assign this ticket:");
    if (!agentId) return;

    try {
      await axios.put(
        `${API_BASE}/Ticket/${ticketId}/assign`,
        { assignedToId: parseInt(agentId) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Ticket #${ticketId} assigned to Agent #${agentId}`);
      fetchTickets();
    } catch (err) {
      console.error("Error assigning ticket:", err);
      alert("Failed to assign ticket");
    }
  };

  // ------------------------ UPDATE STATUS ------------------------
  const updateTicketStatus = async (ticketId) => {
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
      alert(`Ticket #${ticketId} status updated to ${newStatus}`);
      fetchTickets();
    } catch (err) {
      console.error("Error updating status:", err);
      alert("Failed to update status");
    }
  };

  // ------------------------ DELETE TICKET ------------------------
  const deleteTicket = async (ticketId) => {
    if (!window.confirm(`Are you sure you want to delete Ticket #${ticketId}?`))
      return;

    try {
      await axios.delete(`${API_BASE}/Ticket/${ticketId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(`Ticket #${ticketId} deleted successfully.`);
      setTickets((prev) => prev.filter((t) => t.ticketId !== ticketId));
    } catch (err) {
      console.error("Error deleting ticket:", err);
      alert("Failed to delete ticket");
    }
  };

  const COLORS = ["#3498db", "#f39c12", "#9b59b6", "#2ecc71", "#e74c3c"];

  // ------------------------ JSX ------------------------
  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <h1>Welcome, {user?.name} 👋</h1>
        <p>Admin Dashboard — Track and Manage Tickets & Users</p>
      </header>

      {/* Navigation Tabs */}
      <div className="dashboard-tabs">
        <button
          className={activeTab === "tickets" ? "tab active" : "tab"}
          onClick={() => setActiveTab("tickets")}
        >
          🎫 Manage Tickets
        </button>
        <button
          className={activeTab === "users" ? "tab active" : "tab"}
          onClick={() => setActiveTab("users")}
        >
          👥 Manage Users
        </button>
        <div className="pagination">
          <button onClick={() => fetchUsers(1)} className="btn-pagination">
            ⏮ Refresh
          </button>
          <button onClick={() => fetchUsers(2)} className="btn-pagination">
            Next ▶
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {activeTab === "tickets" && (
        <>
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
                  data={Object.entries(stats).map(([name, value]) => ({
                    name,
                    value,
                  }))}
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
            <h4>🎫 All Tickets</h4>
            <table className="styled-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Created By</th>
                  <th>Created Date</th>
                  <th>Comments</th>
                  <th>Assign</th>
                  <th>Update</th>
                  <th>Delete</th>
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
                        <button
                          className="btn-view"
                          onClick={() => viewTicketComments(t.ticketId)}
                        >
                          💬 View
                        </button>
                      </td>
                      <td>
                        <button
                          className="btn-assign"
                          onClick={() => assignTicketToAgent(t.ticketId)}
                        >
                          🧑‍💻 Assign
                        </button>
                      </td>
                      <td>
                        <button
                          className="btn-update"
                          onClick={() => updateTicketStatus(t.ticketId)}
                        >
                          ⚙️ Update
                        </button>
                      </td>
                      <td>
                        <button
                          className="btn-delete"
                          onClick={() => deleteTicket(t.ticketId)}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" className="text-center">
                      No tickets available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Users Table */}
      {activeTab === "users" && (
        <div className="table-container">
          <h4>👥 Registered Users</h4>
          <table className="styled-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((u) => (
                  <tr key={u.userId}>
                    <td>{u.userId}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td
                      className="status-cell"
                      onClick={() => toggleUserStatus(u.userId, u.isActive)}
                      style={{ cursor: "pointer" }}
                    >
                      {u.isActive ? "✅ Active" : "❌ Inactive"}
                    </td>
                    <td>
                      <button
                        className="btn-view"
                        onClick={() => viewUserDetails(u.userId)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}  