import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

const priorityColors = {
  critical: { bg: "rgba(254,202,202,0.5)", border: "rgba(252,165,165,0.5)", color: "#dc2626", dot: "#dc2626" },
  high: { bg: "rgba(254,215,170,0.5)", border: "rgba(251,191,36,0.5)", color: "#d97706", dot: "#f59e0b" },
  medium: { bg: "rgba(199,210,254,0.5)", border: "rgba(165,180,252,0.5)", color: "#4f46e5", dot: "#6366f1" },
  low: { bg: "rgba(187,247,208,0.5)", border: "rgba(134,239,172,0.5)", color: "#16a34a", dot: "#22c55e" },
};

const statusColors = {
  open: { bg: "rgba(199,210,254,0.5)", border: "rgba(165,180,252,0.5)", color: "#4f46e5" },
  in_progress: { bg: "rgba(254,215,170,0.5)", border: "rgba(251,191,36,0.5)", color: "#d97706" },
  resolved: { bg: "rgba(187,247,208,0.5)", border: "rgba(134,239,172,0.5)", color: "#16a34a" },
  closed: { bg: "rgba(226,232,240,0.5)", border: "rgba(203,213,225,0.5)", color: "#64748b" },
};

const CATEGORIES = ["All", "Hardware", "Software", "Network", "Access", "Other"];
const PRIORITIES = ["All", "critical", "high", "medium", "low"];
const STATUSES = ["All", "open", "in_progress", "resolved", "closed"];

export default function Tickets() {
  const { can } = useAuth();
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Hardware", priority: "medium" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchTickets(); }, []);

  const fetchTickets = async () => {
    try {
      const res = await api.get("/tickets");
      setTickets(res.data);
    } catch {} finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!form.title) return;
    setSubmitting(true);
    try {
      await api.post("/tickets", form);
      setShowNew(false);
      setForm({ title: "", description: "", category: "Hardware", priority: "medium" });
      fetchTickets();
    } catch {} finally { setSubmitting(false); }
  };

  const filtered = tickets.filter(t => {
    const matchSearch = t.title?.toLowerCase().includes(search.toLowerCase()) ||
      String(t.id).includes(search);
    const matchPriority = filterPriority === "All" || t.priority === filterPriority;
    const matchStatus = filterStatus === "All" || t.status === filterStatus;
    const matchCategory = filterCategory === "All" || t.category === filterCategory;
    return matchSearch && matchPriority && matchStatus && matchCategory;
  });

  const glassInput = {
    background: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.8)",
    borderRadius: 10, padding: "8px 14px", color: "#2d3748",
    fontFamily: "inherit", fontSize: 13, outline: "none",
    backdropFilter: "blur(10px)"
  };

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

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <div>
              <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, color: "#2d3748", marginBottom: 4 }}>Tickets</h1>
              <p style={{ color: "#a0aec0", fontSize: 13 }}>{filtered.length} tickets found</p>
            </div>
            <button onClick={() => setShowNew(true)} style={{
              background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "#fff",
              border: "none", borderRadius: 14, padding: "11px 22px",
              fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: "pointer",
              boxShadow: "0 4px 15px rgba(124,58,237,0.3)"
            }}>+ New Ticket</button>
          </div>

          {/* Filters */}
          <div style={{
            background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.8)", borderRadius: 16,
            padding: "16px 20px", marginBottom: 20,
            display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center",
            boxShadow: "0 4px 20px rgba(0,0,0,0.04)"
          }}>
            <input placeholder="Search tickets..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...glassInput, width: 220 }} />
            {[
              { label: "Priority", value: filterPriority, set: setFilterPriority, options: PRIORITIES },
              { label: "Status", value: filterStatus, set: setFilterStatus, options: STATUSES },
              { label: "Category", value: filterCategory, set: setFilterCategory, options: CATEGORIES },
            ].map(f => (
              <select key={f.label} value={f.value} onChange={e => f.set(e.target.value)}
                style={{ ...glassInput, cursor: "pointer" }}>
                {f.options.map(o => <option key={o} value={o}>{o === "All" ? `All ${f.label}` : o.replace("_", " ")}</option>)}
              </select>
            ))}
          </div>

          {/* Ticket List */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {loading ? (
              <div style={{ color: "#a0aec0", textAlign: "center", padding: 48 }}>Loading...</div>
            ) : filtered.length === 0 ? (
              <div style={{ color: "#a0aec0", textAlign: "center", padding: 48 }}>No tickets found</div>
            ) : filtered.map(ticket => {
              const p = priorityColors[ticket.priority] || priorityColors.medium;
              const s = statusColors[ticket.status] || statusColors.open;
              return (
                <div key={ticket.id}
                  onClick={() => navigate(`/tickets/${ticket.id}`)}
                  style={{
                    background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255,255,255,0.8)", borderRadius: 16,
                    padding: "16px 20px", cursor: "pointer", transition: "all 0.2s",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
                    display: "flex", justifyContent: "space-between", alignItems: "center"
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.85)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.6)"; e.currentTarget.style.transform = "none"; }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: p.dot, flexShrink: 0 }} />
                    <div>
                      <div style={{ color: "#2d3748", fontSize: 14, fontWeight: 500, marginBottom: 3 }}>{ticket.title}</div>
                      <div style={{ color: "#a0aec0", fontSize: 12 }}>
                        #{ticket.id} · {ticket.category || "General"} · {ticket.created_at?.slice(0, 10)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                    <span style={{ background: p.bg, border: `1px solid ${p.border}`, color: p.color, borderRadius: 8, padding: "3px 10px", fontSize: 11, fontWeight: 600, textTransform: "capitalize" }}>{ticket.priority}</span>
                    <span style={{ background: s.bg, border: `1px solid ${s.border}`, color: s.color, borderRadius: 8, padding: "3px 10px", fontSize: 11, fontWeight: 600, textTransform: "capitalize" }}>{ticket.status?.replace("_", " ")}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* New Ticket Modal */}
      {showNew && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{
            background: "rgba(255,255,255,0.85)", backdropFilter: "blur(30px)",
            border: "1px solid rgba(255,255,255,0.9)", borderRadius: 24,
            padding: 36, width: 520, maxWidth: "90vw",
            boxShadow: "0 25px 50px rgba(0,0,0,0.12)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 20, color: "#2d3748" }}>New Ticket</h2>
              <button onClick={() => setShowNew(false)} style={{ background: "none", border: "none", color: "#a0aec0", cursor: "pointer", fontSize: 20 }}>✕</button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                { label: "Title", field: "title", type: "input", placeholder: "Brief description of the issue" },
              ].map(f => (
                <div key={f.field}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 6, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>{f.label}</label>
                  <input value={form[f.field]} onChange={e => setForm(p => ({ ...p, [f.field]: e.target.value }))}
                    placeholder={f.placeholder} style={{ ...glassInput, width: "100%", padding: "10px 14px" }} />
                </div>
              ))}

              <div>
                <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 6, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Detailed description of the issue..." rows={4}
                  style={{ ...glassInput, width: "100%", padding: "10px 14px", resize: "vertical" }} />
              </div>

              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 6, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Category</label>
                  <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                    style={{ ...glassInput, width: "100%", padding: "10px 14px", cursor: "pointer" }}>
                    {["Hardware", "Software", "Network", "Access", "Other"].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 6, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Priority</label>
                  <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                    style={{ ...glassInput, width: "100%", padding: "10px 14px", cursor: "pointer" }}>
                    {["low", "medium", "high", "critical"].map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button onClick={handleCreate} disabled={submitting || !form.title} style={{
                  flex: 1, background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "#fff",
                  border: "none", borderRadius: 12, padding: "12px", fontSize: 14,
                  fontWeight: 600, fontFamily: "inherit", cursor: "pointer",
                  boxShadow: "0 4px 15px rgba(124,58,237,0.3)"
                }}>{submitting ? "Creating..." : "Create Ticket"}</button>
                <button onClick={() => setShowNew(false)} style={{
                  background: "rgba(226,232,240,0.5)", border: "1px solid rgba(203,213,225,0.5)",
                  color: "#718096", borderRadius: 12, padding: "12px 20px",
                  fontSize: 14, fontFamily: "inherit", cursor: "pointer"
                }}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}