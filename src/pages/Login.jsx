import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/login", { username, password });
      if (res.data.error) { setError(res.data.error); return; }
      login(res.data.user, res.data.token);
      navigate("/dashboard");
    } catch {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #e8f0ff 0%, #f5e6ff 50%, #e6f7ff 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Inter', sans-serif",
      position: "relative", overflow: "hidden"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .glass-input {
          background: rgba(255,255,255,0.5);
          border: 1px solid rgba(255,255,255,0.8);
          border-radius: 12px;
          padding: 12px 16px;
          color: #2d3748;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          width: 100%;
          backdrop-filter: blur(10px);
          transition: all 0.2s;
        }
        .glass-input:focus {
          border-color: rgba(139,92,246,0.5);
          background: rgba(255,255,255,0.7);
          box-shadow: 0 0 0 3px rgba(139,92,246,0.1);
        }
        .glass-input::placeholder { color: #a0aec0; }
        .login-btn {
          background: linear-gradient(135deg, #7c3aed, #4f46e5);
          color: #fff;
          border: none;
          border-radius: 12px;
          padding: 13px;
          font-size: 14px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          width: 100%;
          transition: all 0.2s;
          box-shadow: 0 4px 15px rgba(124,58,237,0.3);
        }
        .login-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(124,58,237,0.4); }
        .login-btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
      `}</style>

      {/* Background blobs */}
      <div style={{ position: "absolute", width: 400, height: 400, borderRadius: "50%", background: "rgba(139,92,246,0.15)", filter: "blur(80px)", top: -100, left: -100 }} />
      <div style={{ position: "absolute", width: 300, height: 300, borderRadius: "50%", background: "rgba(99,102,241,0.12)", filter: "blur(60px)", bottom: -50, right: -50 }} />
      <div style={{ position: "absolute", width: 200, height: 200, borderRadius: "50%", background: "rgba(236,72,153,0.1)", filter: "blur(50px)", top: "50%", right: "20%" }} />

      <div style={{
        background: "rgba(255,255,255,0.6)",
        backdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.8)",
        borderRadius: 24,
        padding: 44,
        width: 400,
        boxShadow: "0 25px 50px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.9)",
        position: "relative", zIndex: 1
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
          <div style={{
            width: 40, height: 40,
            background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
            borderRadius: 12, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 18, color: "#fff",
            boxShadow: "0 4px 12px rgba(124,58,237,0.3)"
          }}>🎫</div>
          <div>
            <div style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 16, color: "#2d3748", letterSpacing: 1 }}>IT HELPDESK</div>
            <div style={{ fontSize: 10, color: "#a0aec0", letterSpacing: 2, textTransform: "uppercase" }}>Ticketing System</div>
          </div>
        </div>

        <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 24, color: "#2d3748", marginBottom: 6 }}>Welcome back</h2>
        <p style={{ color: "#a0aec0", fontSize: 13, marginBottom: 28 }}>Sign in to your account</p>

        {error && (
          <div style={{
            background: "rgba(254,202,202,0.5)", border: "1px solid rgba(252,165,165,0.5)",
            borderRadius: 10, padding: "10px 14px", color: "#dc2626",
            fontSize: 13, marginBottom: 20, backdropFilter: "blur(10px)"
          }}>{error}</div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 6, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Username</label>
            <input className="glass-input" placeholder="Enter your username" value={username}
              onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: "#718096", display: "block", marginBottom: 6, fontWeight: 500, textTransform: "uppercase", letterSpacing: 1 }}>Password</label>
            <input className="glass-input" type="password" placeholder="Enter your password" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()} />
          </div>
          <button className="login-btn" onClick={handleLogin} disabled={loading} style={{ marginTop: 8 }}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>

        <p style={{ color: "#a0aec0", fontSize: 11, marginTop: 24, textAlign: "center" }}>
          Contact your administrator to get access
        </p>
      </div>
    </div>
  );
}