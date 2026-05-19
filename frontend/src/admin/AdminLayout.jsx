import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  LogOut,
  ShieldCheck,
  Sun,
  Moon,
  Menu,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const AdminLayout = ({ children, setPage }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menu = [
    { label: "Dashboard", icon: LayoutDashboard, page: "dashboard" },
    { label: "Users", icon: Users, page: "users" },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg-color)" }}>

      {/* ✅ DESKTOP SIDEBAR */}
      <div className="desktop-sidebar">
        <div>
          <h2 className="admin-title">ADMIN PANEL</h2>

          {menu.map((item) => (
            <div
              key={item.page}
              className="admin-menu-item"
              onClick={() => setPage(item.page)}
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <button onClick={handleLogout} className="admin-logout">
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* ✅ MOBILE DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: "spring", stiffness: 120 }}
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                bottom: 0,
                width: 240,
                background: "var(--card-bg)",
                borderRight: "1px solid var(--border-color)",
                padding: 20,
                zIndex: 3000,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between"
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                  <h2 className="admin-title">ADMIN</h2>
                  <button onClick={() => setMobileOpen(false)}>
                    <X size={20} />
                  </button>
                </div>

                {menu.map((item) => (
                  <div
                    key={item.page}
                    className="admin-menu-item"
                    onClick={() => {
                      setPage(item.page);
                      setMobileOpen(false);
                    }}
                  >
                    <item.icon size={16} />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>

              <button onClick={handleLogout} className="admin-logout">
                <LogOut size={16} />
                Logout
              </button>
            </motion.div>

            {/* ✅ OVERLAY */}
            <motion.div
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.5)",
                zIndex: 2000
              }}
            />
          </>
        )}
      </AnimatePresence>

      {/* ✅ MAIN */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>

        {/* ✅ HEADER */}
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border-color)",
            background: "var(--card-bg)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              className="mobile-toggle"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </button>

            <ShieldCheck size={20} color="#22d3ee" />
            <span>Hello {user?.name}</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button onClick={toggleTheme} className="admin-icon-btn">
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>

        <div style={{ padding: 20 }}>
          {children}
        </div>
      </div>

      {/* ✅ STYLES */}
      <style>{`
        .desktop-sidebar {
          width: 240px;
          background: var(--card-bg);
          border-right: 1px solid var(--border-color);
          padding: 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .admin-title {
          font-weight: 900;
          margin-bottom: 30px;
          background: linear-gradient(135deg,#9d4edd,#22d3ee);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .admin-menu-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 12px;
          cursor: pointer;
          margin-bottom: 10px;
          background: rgba(157,78,221,0.08);
          border: 1px solid rgba(157,78,221,0.2);
        }

        .admin-logout {
          padding: 10px;
          border-radius: 12px;
          border: 1px solid rgba(248,113,113,0.4);
          background: rgba(248,113,113,0.1);
          color: #f87171;
          display: flex;
          align-items: center;
          gap: 8px;
          justify-content: center;
          cursor: pointer;
        }

        .admin-icon-btn {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          padding: 8px;
          border-radius: 10px;
          cursor: pointer;
        }

        .mobile-toggle {
          display: none;
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          padding: 6px;
          border-radius: 8px;
          cursor: pointer;
        }

        /* ✅ RESPONSIVE */
        @media (max-width: 900px) {
          .desktop-sidebar {
            display: none;
          }
          .mobile-toggle {
            display: flex;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;