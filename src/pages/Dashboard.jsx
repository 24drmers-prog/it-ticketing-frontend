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

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.6)",
      backdropFilter: "blur(20px)",
      border: "1px solid rgba(255,255,255,0.8)",
      borderRadius: 20,
      padding: "24px 28px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
      display: "flex", alignItems: "center", gap: 16
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: 16,
        background: color, display: "flex",
        alignItems: "center", justifyContent: "center", fontSize: 22
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, color: "#2d3748", lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: "#a0aec0", marginTop: 4, fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, can } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, ticketsRes] = await Promise.all([
        api.get("/tickets/stats"),
        api.get("/tickets")
      ]);
      setStats(statsRes.data);
      setTickets(ticketsRes.data.slice(0, 5));
    } catch {}
    finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e8f0ff 0%, #f5e6ff 50%, #e6f7ff 100%)",
      fontFamily: "'Inter', sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');
      `}</style>

      {/* Background blobs */}
      <div style={{ position: "fixed", width: 500, height: 500, borderRadius: "50%", background: "rgba(139,92,246,0.08)", filter: "blur(80px)", top: -100, left: -100, zIndex: 0 }} />
      <div style={{ position: "fixed", width: 400, height: 400, borderRadius: "50%", background: "rgba(99,102,241,0.06)", filter: "blur(60px)", bottom: -100, right: -100, zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        <Navbar />

        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <div>
              <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 26, color: "#2d3748", marginBottom: 4 }}>
                Good day, {user?.name?.split(" ")[0]} 👋
              </h1>
              <p style={{ color: "#a0aec0", fontSize: 14 }}>Here's what's happening with your tickets</p>
            </div>
            <button onClick={() => navigate("/tickets/new")} style={{
              background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
              color: "#fff", border: "none", borderRadius: 14,
              padding: "11px 22px", fontSize: 13, fontWeight: 600,
              fontFamily: "inherit", cursor: "pointer",
              boxShadow: "0 4px 15px rgba(124,58,237,0.3)",
              display: "flex", alignItems: "center", gap: 6
            }}>+ New Ticket</button>
          </div>

          {/* Stats */}
          {stats && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
              <StatCard label="Total Tickets" value={stats.total} icon="🎫" color="rgba(139,92,246,0.15)" />
              <StatCard label="Open" value={stats.open} icon="📬" color="rgba(99,102,241,0.15)" />
              <StatCard label="In Progress" value={stats.in_progress} icon="⚙️" color="rgba(245,158,11,0.15)" />
              <StatCard label="Resolved" value={stats.resolved} icon="✅" color="rgba(16,185,129,0.15)" />
              <StatCard label="Critical" value={stats.critical} icon="🚨" color="rgba(220,38,38,0.15)" />
            </div>
          )}

          {/* Recent Tickets */}
          <div style={{
            background: "rgba(255,255,255,0.6)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.8)",
            borderRadius: 20,
            padding: 24,
            boxShadow: "0 4px 20px rgba(0,0,0,0.06)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 18, color: "#2d3748" }}>Recent Tickets</h2>
              <button onClick={() => navigate("/tickets")} style={{
                background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)",
                color: "#7c3aed", borderRadius: 10, padding: "6px 14px",
                fontSize: 12, fontFamily: "inherit", cursor: "pointer", fontWeight: 500
              }}>View All</button>
            </div>

            {loading ? (
              <div style={{ color: "#a0aec0", textAlign: "center", padding: 32 }}>Loading...</div>
            ) : tickets.length === 0 ? (
              <div style={{ color: "#a0aec0", textAlign: "center", padding: 32 }}>No tickets yet</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {tickets.map(ticket => {
                  const p = priorityColors[ticket.priority] || priorityColors.medium;
                  const s = statusColors[ticket.status] || statusColors.open;
                  return (
                    <div key={ticket.id}
                      onClick={() => navigate(`/tickets/${ticket.id}`)}
                      style={{
                        background: "rgba(255,255,255,0.5)",
                        border: "1px solid rgba(255,255,255,0.8)",
                        borderRadius: 14, padding: "14px 18px",
                        display: "flex", justifyContent: "space-between", alignItems: "center",
                        cursor: "pointer", transition: "all 0.2s"
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.8)"}
                      onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.5)"}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.dot, flexShrink: 0 }} />
                        <div>
                          <div style={{ color: "#2d3748", fontSize: 14, fontWeight: 500 }}>{ticket.title}</div>
                          <div style={{ color: "#a0aec0", fontSize: 12, marginTop: 2 }}>
                            #{ticket.id} · {ticket.category || "General"} · {ticket.created_at?.slice(0, 10)}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{
                          background: p.bg, border: `1px solid ${p.border}`,
                          color: p.color, borderRadius: 8, padding: "3px 10px",
                          fontSize: 11, fontWeight: 600, textTransform: "capitalize"
                        }}>{ticket.priority}</span>
                        <span style={{
                          background: s.bg, border: `1px solid ${s.border}`,
                          color: s.color, borderRadius: 8, padding: "3px 10px",
                          fontSize: 11, fontWeight: 600, textTransform: "capitalize"
                        }}>{ticket.status?.replace("_", " ")}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}