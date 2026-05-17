import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };

  const navItems = [
    { label: "Dashboard", path: "/dashboard", show: true },
    { label: "Tickets", path: "/tickets", show: true },
    { label: "Users", path: "/users", show: can.manageUsers },
  ].filter(i => i.show);

  const roleColors = {
    superuser: "#7c3aed",
    admin: "#4f46e5",
    agent: "#0ea5e9",
    user: "#10b981",
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <style>{`
        .nav-link {
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          padding: 7px 16px;
          border-radius: 10px;
          transition: all 0.2s;
          font-family: inherit;
        }
        .nav-link:hover { background: rgba(255,255,255,0.5); }
        .nav-link.active {
          background: rgba(255,255,255,0.7);
          box-shadow: 0 2px 8px rgba(0,0,0,0.06);
        }
        .logout-btn {
          background: rgba(254,202,202,0.4);
          border: 1px solid rgba(252,165,165,0.4);
          color: #dc2626;
          padding: 6px 14px;
          border-radius: 10px;
          cursor: pointer;
          font-size: 12px;
          font-family: inherit;
          font-weight: 500;
          transition: all 0.2s;
        }
        .logout-btn:hover { background: rgba(254,202,202,0.7); }
      `}</style>

      <nav style={{
        background: "rgba(255,255,255,0.6)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.8)",
        padding: "12px 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        fontFamily: "'Inter', sans-serif",
        position: "sticky", top: 0, zIndex: 50,
        boxShadow: "0 1px 20px rgba(0,0,0,0.05)"
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32,
            background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
            borderRadius: 10, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 15,
            boxShadow: "0 3px 10px rgba(124,58,237,0.3)"
          }}>🎫</div>
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 15, color: "#2d3748", letterSpacing: 1 }}>
            IT HELPDESK
          </span>
        </div>

        {/* Nav Links */}
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {navItems.map(item => (
            <Link key={item.path} to={item.path}
              className={`nav-link ${isActive(item.path) ? "active" : ""}`}
              style={{ color: isActive(item.path) ? "#7c3aed" : "#718096" }}>
              {item.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 13, color: "#2d3748", fontWeight: 500 }}>{user?.name}</div>
            <div style={{ fontSize: 10, color: roleColors[user?.role] || "#7c3aed", textTransform: "uppercase", letterSpacing: 1, fontWeight: 600 }}>
              {user?.role?.replace("_", " ")}
            </div>
          </div>
          <div style={{
            width: 34, height: 34, borderRadius: "50%",
            background: "linear-gradient(135deg, #7c3aed, #4f46e5)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: 13, fontWeight: 700
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>
    </>
  );
}