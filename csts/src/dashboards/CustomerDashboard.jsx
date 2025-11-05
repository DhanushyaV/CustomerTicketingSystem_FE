import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import "./CustomerDashboard.css";

export default function CustomerDashboard() {
  const { token, user, logout } = useContext(AuthContext);
  const [tickets, setTickets] = useState([]);
  const [activeTab, setActiveTab] = useState("mytickets");

  const [newTicket, setNewTicket] = useState({
    title: "",
    description: "",
    priority: "Medium",
  });

  const [commentText, setCommentText] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const API_BASE = "http://localhost:5065/api";

  // -------- Fetch My Tickets --------
  const fetchMyTickets = async () => {
    try {
      const res = await axios.get(`${API_BASE}/Ticket/mytickets`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = res.data.data || [];
      setTickets(data);
    } catch (err) {
      console.error("Error fetching my tickets:", err);
      alert("⚠️ Failed to load your tickets.");
    }
  };

  useEffect(() => {
    if (activeTab === "mytickets") fetchMyTickets();
  }, [activeTab]);

  // -------- View Comments --------
  const viewComments = async (ticketId) => {
    try {
      const res = await axios.get(`${API_BASE}/Comment/${ticketId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const comments = res.data.data || res.data || [];
      if (comments.length === 0) {
        alert("No comments for this ticket yet.");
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
      console.error("Error loading comments:", err);
      alert("⚠️ Failed to fetch comments.");
    }
  };

  // -------- Add Comment --------
  const addComment = async (ticketId) => {
    const message = prompt("Enter your comment:");
    if (!message) return;

    try {
      await axios.post(
        `${API_BASE}/Comment`,
        { ticketId, userId: user.userId, message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Comment added successfully!");
    } catch (err) {
      console.error("Error adding comment:", err);
      alert("⚠️ Failed to add comment.");
    }
  };

  // -------- Create Ticket --------
  const createTicket = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${API_BASE}/Ticket`,
        {
          title: newTicket.title,
          description: newTicket.description,
          priority: newTicket.priority,
          createdById: user.userId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Ticket created successfully!");
      setNewTicket({ title: "", description: "", priority: "Medium" });
      fetchMyTickets();
      setActiveTab("mytickets");
    } catch (err) {
      console.error("Error creating ticket:", err);
      alert("⚠️ Failed to create ticket.");
    }
  };

  // -------- JSX --------
  return (
    <div className="customer-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Welcome, {user?.name} 👋</h1>
          <p>Track your support tickets and stay updated.</p>
        </div>
        <button className="btn-logout" onClick={logout}>
          🚪 Logout
        </button>
      </header>

      <div className="dashboard-tabs">
        <button
          className={activeTab === "mytickets" ? "tab active" : "tab"}
          onClick={() => setActiveTab("mytickets")}
        >
          🎟️ My Tickets
        </button>
        <button
          className={activeTab === "createticket" ? "tab active" : "tab"}
          onClick={() => setActiveTab("createticket")}
        >
          🆕 Create Ticket
        </button>
      </div>

      {/* -------- My Tickets -------- */}
      {activeTab === "mytickets" && (
        <div className="table-container">
          <h4>🎫 My Tickets</h4>
          <table className="styled-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Priority</th>
                <th>Status</th>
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
                    <td>{t.priority}</td>
                    <td>{t.status}</td>
                    <td>{new Date(t.createdDate).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn-view"
                        onClick={() => viewComments(t.ticketId)}
                      >
                        💬 View
                      </button>
                      <button
                        className="btn-add"
                        onClick={() => addComment(t.ticketId)}
                      >
                        ➕ Add
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">
                    No tickets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* -------- Create Ticket Form -------- */}
      {activeTab === "createticket" && (
        <form className="create-ticket-form" onSubmit={createTicket}>
          <h3>🆕 Create New Ticket</h3>
          <input
            type="text"
            placeholder="Enter title"
            value={newTicket.title}
            onChange={(e) =>
              setNewTicket({ ...newTicket, title: e.target.value })
            }
            required
          />
          <textarea
            placeholder="Describe your issue"
            value={newTicket.description}
            onChange={(e) =>
              setNewTicket({ ...newTicket, description: e.target.value })
            }
            required
          />
          <select
            value={newTicket.priority}
            onChange={(e) =>
              setNewTicket({ ...newTicket, priority: e.target.value })
            }
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <button className="btn-create" type="submit">
            🚀 Submit Ticket
          </button>
        </form>
      )}
    </div>
  );
}
