import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

const priorityColors = {
  critical: { bg: "rgba(254,202,202,0.5)", border: "rgba(252,165,165,0.5)", color: "#dc2626" },
  high: { bg: "rgba(254,215,170,0.5)", border: "rgba(251,191,36,0.5)", color: "#d97706" },
  medium: { bg: "rgba(199,210,254,0.5)", border: "rgba(165,180,252,0.5)", color: "#4f46e5" },
  low: { bg: "rgba(187,247,208,0.5)", border: "rgba(134,239,172,0.5)", color: "#16a34a" },
};

const statusOptions = ["open", "in_progress", "resolved", "closed"];
const priorityOptions = ["low", "medium", "high", "critical"];

export default function TicketDetail() {
  const { id } = useParams();
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const chatEndRef = useRef(null);

  const [ticket, setTicket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [agents, setAgents] = useState([]);
  const [updating, setUpdating] = useState(false);

  useEffect(() => { fetchAll(); }, [id]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const fetchAll = async () => {
    try {
      const [ticketRes, chatRes] = await Promise.all([
        api.get(`/tickets/${id}`),
        api.get(`/tickets/${id}/chat`)
      ]);
      setTicket(ticketRes.data);
      setMessages(chatRes.data);
      if (can.manageUsers) {
        const usersRes = await api.get("/users");
        setAgents(usersRes.data.filter(u => ["agent", "admin", "superuser"].includes(u.role)));
      }
    } catch {} finally { setLoading(false); }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await api.post(`/tickets/${id}/chat`, { message, is_internal: isInternal });
      setMessage("");
      const res = await api.get(`/tickets/${id}/chat`);
      setMessages(res.data);
    } catch {} finally { setSending(false); }
  };

  const updateTicket = async (field, value) => {
    setUpdating(true);
    try {
      const res = await api.put(`/tickets/${id}`, { [field]: value });
      setTicket(res.data.ticket);
    } catch {} finally { setUpdating(false); }
  };

  const glassInput = {
    background: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.8)",
    borderRadius: 10, padding: "8px 14px", color: "#2d3748",
    fontFamily: "inherit", fontSize: 13, outline: "none",
    backdropFilter: "blur(10px)"
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #e8f0ff 0%, #f5e6ff 50%, #e6f7ff 100%)", fontFamily: "Inter, sans-serif" }}>
      <Navbar />
      <div style={{ textAlign: "center", padding: 80, color: "#a0aec0" }}>Loading...</div>
    </div>
  );

  if (!ticket) return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #e8f0ff 0%, #f5e6ff 50%, #e6f7ff 100%)", fontFamily: "Inter, sans-serif" }}>
      <Navbar />
      <div style={{ textAlign: "center", padding: 80, color: "#a0aec0" }}>Ticket not found</div>
    </div>
  );

  const p = priorityColors[ticket.priority] || priorityColors.medium;

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e8f0ff 0%, #f5e6ff 50%, #e6f7ff 100%)",
      fontFamily: "'Inter', sans-serif"
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');`}</style>
      <div style={{ position: "fixed", width: 500, height: 500, borderRadius: "50%", background: "rgba(139,92,246,0.08)", filter: "blur(80px)", top: -100, left: -100, zIndex: 0 }} />
      <div style={{ position: "fixed", width: 400, height: 400, borderRadius: "50%", background: "rgba(99,102,241,0.06)", filter: "blur(60px)", bottom: -100, right: -100, zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        <Navbar />
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>

          {/* Back */}
          <button onClick={() => navigate("/tickets")} style={{
            background: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.8)",
            borderRadius: 10, padding: "7px 14px", fontSize: 13, color: "#718096",
            fontFamily: "inherit", cursor: "pointer", marginBottom: 20,
            display: "flex", alignItems: "center", gap: 6
          }}>← Back to Tickets</button>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>

            {/* Left — Ticket Info + Chat */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

              {/* Ticket Header */}
              <div style={{
                background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.8)", borderRadius: 20,
                padding: 28, boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div>
                    <div style={{ color: "#a0aec0", fontSize: 12, marginBottom: 6 }}>Ticket #{ticket.id}</div>
                    <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, color: "#2d3748", marginBottom: 8 }}>{ticket.title}</h1>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span style={{ background: p.bg, border: `1px solid ${p.border}`, color: p.color, borderRadius: 8, padding: "3px 10px", fontSize: 11, fontWeight: 600, textTransform: "capitalize" }}>{ticket.priority}</span>
                      <span style={{ background: "rgba(226,232,240,0.5)", border: "1px solid rgba(203,213,225,0.5)", color: "#64748b", borderRadius: 8, padding: "3px 10px", fontSize: 11, fontWeight: 600 }}>{ticket.category || "General"}</span>
                    </div>
                  </div>
                </div>
                {ticket.description && (
                  <p style={{ color: "#4a5568", fontSize: 14, lineHeight: 1.6, background: "rgba(255,255,255,0.4)", borderRadius: 12, padding: 16 }}>
                    {ticket.description}
                  </p>
                )}
                <div style={{ color: "#a0aec0", fontSize: 12, marginTop: 12 }}>
                  Created {ticket.created_at?.slice(0, 10)} · Last updated {ticket.updated_at?.slice(0, 10)}
                </div>
              </div>

              {/* Chat */}
              <div style={{
                background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.8)", borderRadius: 20,
                padding: 24, boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
                display: "flex", flexDirection: "column", gap: 0
              }}>
                <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 16, color: "#2d3748", marginBottom: 16 }}>
                  Chat & Feedback
                </h2>

                {/* Messages */}
                <div style={{ height: 360, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, marginBottom: 16, paddingRight: 4 }}>
                  {messages.length === 0 ? (
                    <div style={{ color: "#a0aec0", textAlign: "center", padding: 32, fontSize: 13 }}>No messages yet. Start the conversation.</div>
                  ) : messages.map(msg => {
                    const isMe = msg.user_id === user?.id;
                    return (
                      <div key={msg.id} style={{ display: "flex", flexDirection: isMe ? "row-reverse" : "row", gap: 10, alignItems: "flex-end" }}>
                        <div style={{
                          width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                          background: isMe ? "linear-gradient(135deg, #7c3aed, #4f46e5)" : "rgba(226,232,240,0.8)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: isMe ? "#fff" : "#718096", fontSize: 11, fontWeight: 700
                        }}>{msg.user_name?.charAt(0)?.toUpperCase()}</div>
                        <div style={{ maxWidth: "70%" }}>
                          {msg.is_internal && (
                            <div style={{ fontSize: 10, color: "#d97706", marginBottom: 2, textAlign: isMe ? "right" : "left", fontWeight: 600 }}>🔒 Internal</div>
                          )}
                          <div style={{
                            background: isMe ? "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.15))" : "rgba(255,255,255,0.7)",
                            border: isMe ? "1px solid rgba(124,58,237,0.2)" : "1px solid rgba(255,255,255,0.9)",
                            borderRadius: isMe ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                            padding: "10px 14px", backdropFilter: "blur(10px)"
                          }}>
                            <div style={{ fontSize: 13, color: "#2d3748" }}>{msg.message}</div>
                          </div>
                          <div style={{ fontSize: 10, color: "#a0aec0", marginTop: 3, textAlign: isMe ? "right" : "left" }}>
                            {msg.user_name} · {msg.created_at?.slice(11, 16)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>

                {/* Input */}
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.8)", paddingTop: 16 }}>
                  {can.sendInternal && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                      <input type="checkbox" id="internal" checked={isInternal} onChange={e => setIsInternal(e.target.checked)} />
                      <label htmlFor="internal" style={{ fontSize: 12, color: "#d97706", fontWeight: 500, cursor: "pointer" }}>
                        🔒 Internal note (only visible to agents)
                      </label>
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 10 }}>
                    <input
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && !e.shiftKey && sendMessage()}
                      placeholder="Type a message..."
                      style={{ ...glassInput, flex: 1, padding: "10px 14px" }}
                    />
                    <button onClick={sendMessage} disabled={sending || !message.trim()} style={{
                      background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "#fff",
                      border: "none", borderRadius: 10, padding: "10px 18px",
                      fontSize: 13, fontFamily: "inherit", cursor: "pointer", fontWeight: 600,
                      boxShadow: "0 3px 10px rgba(124,58,237,0.3)"
                    }}>{sending ? "..." : "Send"}</button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right — Details Panel */}
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              {/* Status */}
              <div style={{
                background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.8)", borderRadius: 20,
                padding: 22, boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
              }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 14, color: "#2d3748", marginBottom: 14 }}>Status</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {statusOptions.map(s => (
                    <button key={s} onClick={() => can.updateTickets && updateTicket("status", s)}
                      disabled={!can.updateTickets || updating}
                      style={{
                        background: ticket.status === s ? "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.15))" : "rgba(255,255,255,0.4)",
                        border: ticket.status === s ? "1px solid rgba(124,58,237,0.3)" : "1px solid rgba(255,255,255,0.8)",
                        borderRadius: 10, padding: "9px 14px", fontSize: 13,
                        color: ticket.status === s ? "#7c3aed" : "#718096",
                        fontFamily: "inherit", cursor: can.updateTickets ? "pointer" : "default",
                        fontWeight: ticket.status === s ? 600 : 400,
                        textAlign: "left", textTransform: "capitalize", transition: "all 0.15s"
                      }}>
                      {s.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Priority */}
              <div style={{
                background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.8)", borderRadius: 20,
                padding: 22, boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
              }}>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 14, color: "#2d3748", marginBottom: 14 }}>Priority</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {priorityOptions.map(pr => {
                    const c = priorityColors[pr];
                    return (
                      <button key={pr} onClick={() => can.updateTickets && updateTicket("priority", pr)}
                        disabled={!can.updateTickets || updating}
                        style={{
                          background: ticket.priority === pr ? c.bg : "rgba(255,255,255,0.4)",
                          border: ticket.priority === pr ? `1px solid ${c.border}` : "1px solid rgba(255,255,255,0.8)",
                          borderRadius: 10, padding: "9px 14px", fontSize: 13,
                          color: ticket.priority === pr ? c.color : "#718096",
                          fontFamily: "inherit", cursor: can.updateTickets ? "pointer" : "default",
                          fontWeight: ticket.priority === pr ? 600 : 400,
                          textAlign: "left", textTransform: "capitalize", transition: "all 0.15s"
                        }}>
                        {pr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assign */}
              {can.assignTickets && agents.length > 0 && (
                <div style={{
                  background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
                  border: "1px solid rgba(255,255,255,0.8)", borderRadius: 20,
                  padding: 22, boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
                }}>
                  <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 14, color: "#2d3748", marginBottom: 14 }}>Assign To</h3>
                  <select
                    value={ticket.assigned_to || ""}
                    onChange={e => updateTicket("assigned_to", e.target.value ? parseInt(e.target.value) : null)}
                    style={{ ...glassInput, width: "100%", cursor: "pointer" }}
                  >
                    <option value="">Unassigned</option>
                    {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
              )}

              {/* Delete */}
              {can.deleteTickets && (
                <button onClick={async () => {
                  if (window.confirm("Delete this ticket?")) {
                    await api.delete(`/tickets/${id}`);
                    navigate("/tickets");
                  }
                }} style={{
                  background: "rgba(254,202,202,0.4)", border: "1px solid rgba(252,165,165,0.4)",
                  color: "#dc2626", borderRadius: 14, padding: "11px",
                  fontSize: 13, fontFamily: "inherit", cursor: "pointer", fontWeight: 500
                }}>Delete Ticket</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}