import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

const roleColors = {
  superuser: { bg: "rgba(139,92,246,0.15)", border: "rgba(139,92,246,0.3)", color: "#7c3aed" },
  admin: { bg: "rgba(99,102,241,0.15)", border: "rgba(99,102,241,0.3)", color: "#4f46e5" },
  agent: { bg: "rgba(14,165,233,0.15)", border: "rgba(14,165,233,0.3)", color: "#0ea5e9" },
  user: { bg: "rgba(16,185,129,0.15)", border: "rgba(16,185,129,0.3)", color: "#10b981" },
};

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ username: "", password: "", name: "", role: "user", email: "", department: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/users");
      setUsers(res.data);
    } catch {} finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!form.username || !form.password || !form.name) { setError("Username, password and name are required"); return; }
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post("/users", form);
      if (res.data.error) { setError(res.data.error); return; }
      setShowNew(false);
      setForm({ username: "", password: "", name: "", role: "user", email: "", department: "" });
      fetchUsers();
    } catch (e) {
      setError(e.message);
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsers();
    } catch {}
  };

  const glassInput = {
    background: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.8)",
    borderRadius: 10, padding: "10px 14px", color: "#2d3748",
    fontFamily: "inherit", fontSize: 13, outline: "none",
    backdropFilter: "blur(10px)", width: "100%"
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
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <div>
              <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, color: "#2d3748", marginBottom: 4 }}>Users</h1>
              <p style={{ color: "#a0aec0", fontSize: 13 }}>{users.length} total users</p>
            </div>
            <button onClick={() => setShowNew(true)} style={{
              background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "#fff",
              border: "none", borderRadius: 14, padding: "11px 22px",
              fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: "pointer",
              boxShadow: "0 4px 15px rgba(124,58,237,0.3)"
            }}>+ Add User</button>
          </div>

          {loading ? (
            <div style={{ color: "#a0aec0", textAlign: "center", padding: 48 }}>Loading...</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
              {users.map(u => {
                const rc = roleColors[u.role] || roleColors.user;
                const isMe = u.id === currentUser?.id;
                return (
                  <div key={u.id} style={{
                    background: "rgba(255,255,255,0.6)", backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255,255,255,0.8)", borderRadius: 18,
                    padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.05)"
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 42, height: 42, borderRadius: "50%",
                          background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "#fff", fontSize: 16, fontWeight: 700
                        }}>{u.name?.charAt(0)?.toUpperCase()}</div>
                        <div>
                          <div style={{ color: "#2d3748", fontSize: 14, fontWeight: 600 }}>
                            {u.name} {isMe && <span style={{ color: "#a0aec0", fontSize: 11 }}>(you)</span>}
                          </div>
                          <div style={{ color: "#a0aec0", fontSize: 12 }}>@{u.username}</div>
                        </div>
                      </div>
                      <span style={{
                        background: rc.bg, border: `1px solid ${rc.border}`,
                        color: rc.color, borderRadius: 8, padding: "3px 10px",
                        fontSize: 11, fontWeight: 600, textTransform: "capitalize"
                      }}>{u.role}</span>
                    </div>

                    <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 4 }}>
                      {u.email && <div style={{ fontSize: 12, color: "#718096" }}>📧 {u.email}</div>}
                      {u.department && <div style={{ fontSize: 12, color: "#718096" }}>🏢 {u.department}</div>}
                      <div style={{ fontSize: 12, color: "#a0aec0" }}>Joined {u.created_at?.slice(0, 10)}</div>
                    </div>

                    {!isMe && (
                      <button onClick={() => handleDelete(u.id)} style={{
                        marginTop: 14, width: "100%",
                        background: "rgba(254,202,202,0.3)", border: "1px solid rgba(252,165,165,0.3)",
                        color: "#dc2626", borderRadius: 10, padding: "7px",
                        fontSize: 12, fontFamily: "inherit", cursor: "pointer"
                      }}>Delete</button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* New User Modal */}
      {showNew && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{
            background: "rgba(255,255,255,0.85)", backdropFilter: "blur(30px)",
            border: "1px solid rgba(255,255,255,0.9)", borderRadius: 24,
            padding: 36, width: 480, maxWidth: "90vw",
            boxShadow: "0 25px 50px rgba(0,0,0,0.12)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
              <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 20, color: "#2d3748" }}>Add User</h2>
              <button onClick={() => { setShowNew(false); setError(""); }} style={{ background: "none", border: "none", color: "#a0aec0", cursor: "pointer", fontSize: 20 }}>✕</button>
            </div>

            {error && (
              <div style={{ background: "rgba(254,202,202,0.5)", border: "1px solid rgba(252,165,165,0.5)", borderRadius: 10, padding: "10px 14px", color: "#dc2626", fontSize: 13, marginBottom: 16 }}>{error}</div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 5, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Full Name</label>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="John Doe" style={glassInput} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 5, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Username</label>
                  <input value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} placeholder="johndoe" style={glassInput} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 5, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Password</label>
                <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••" style={glassInput} />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 5, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Email</label>
                  <input value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="john@company.com" style={glassInput} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 5, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Department</label>
                  <input value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} placeholder="IT, Finance..." style={glassInput} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 5, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Role</label>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} style={{ ...glassInput, cursor: "pointer" }}>
                  {["user", "agent", "admin", "superuser"].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <button onClick={handleCreate} disabled={submitting} style={{
                  flex: 1, background: "linear-gradient(135deg, #7c3aed, #4f46e5)", color: "#fff",
                  border: "none", borderRadius: 12, padding: "12px", fontSize: 14,
                  fontWeight: 600, fontFamily: "inherit", cursor: "pointer",
                  boxShadow: "0 4px 15px rgba(124,58,237,0.3)"
                }}>{submitting ? "Creating..." : "Create User"}</button>
                <button onClick={() => { setShowNew(false); setError(""); }} style={{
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