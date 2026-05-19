import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNotifications } from "../context/NotificationContext";
import {
  Activity, LayoutDashboard, Dumbbell, Apple, TrendingUp,
  BarChart2, User, LogOut, Menu, X, Sun, Moon, Bell, MessageSquare, FileText
} from "lucide-react";

const navItems = [
  { path: "/dashboard",  label: "Dashboard",  icon: LayoutDashboard },
  { path: "/workouts",   label: "Workouts",   icon: Dumbbell },
  { path: "/nutrition",  label: "Nutrition",  icon: Apple },
  { path: "/progress",   label: "Progress",   icon: TrendingUp },
  { path: "/analytics",  label: "Analytics",  icon: BarChart2 },
  { path: "/profile",    label: "Profile",    icon: User },
  { path: "/reminders",  label: "Reminders",  icon: Bell },
  { path: "/reports",    label: "Reports",    icon: FileText },
  { path: "/support",    label: "Support",    icon: MessageSquare },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount, markAllRead } = useNotifications();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMobileOpen(false);
  };

  return (
    <>
      <nav className="nb-main" style={{
        background: scrolled ? "rgba(10,10,20,0.98)" : "rgba(10,10,20,0.85)",
      }}>
        {/* Gradient shimmer line */}
        <div className="nb-shimmer" />

        <div className="nb-container">

          {/* LOGO */}
          <Link to="/dashboard" className="nb-logo">
            <motion.div
              className="nb-logo-icon"
              animate={{
                rotate: 360,
                boxShadow: [
                  "0 0 12px rgba(34,197,94,0.3)",
                  "0 0 22px rgba(34,197,94,0.6)",
                  "0 0 12px rgba(34,197,94,0.3)"
                ]
              }}
              transition={{
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                boxShadow: { duration: 2.5, repeat: Infinity, ease: "easeInOut" }
              }}
            >
              <Activity size={17} color="#000" />
            </motion.div>
            <span className="nb-logo-text">FitTrack Pro</span>
          </Link>

          {/* DESKTOP LINKS — pill row */}
          <div className="nb-links-row">
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} className={`nb-link ${active ? "active" : ""}`}>
                  <item.icon size={13} />
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* RIGHT SIDE */}
          <div className="nb-right">

            {/* Theme toggle */}
            <motion.button onClick={toggleTheme} whileTap={{ scale: 0.9 }} className="nb-icon-btn">
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </motion.button>

            {/* Bell */}
            <div
              className="nb-bell-wrap"
              onClick={() => { navigate("/reminders"); markAllRead?.(); }}
            >
              <motion.div whileTap={{ scale: 0.9 }} className="nb-icon-btn">
                <Bell size={15} />
              </motion.div>
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  className="nb-badge"
                >
                  {unreadCount}
                </motion.span>
              )}
            </div>

            {/* Avatar + name */}
            {user && (
              <div className="nb-user">
                {user.profilePicture ? (
  <img
    src={user.profilePicture}
    alt="profile"
    style={{
      width: "34px",
      height: "34px",
      borderRadius: "10px",
      objectFit: "cover"
    }}
  />
) : (
  <span>
    {user.name?.[0]?.toUpperCase()}
  </span>
)}
                <span className="nb-name">{user.name}</span>
                {user.role === "admin" && <span className="nb-admin-badge">ADMIN</span>}
              </div>
            )}

            {/* Logout */}
            <motion.button onClick={handleLogout} whileTap={{ scale: 0.95 }} className="nb-logout">
              <LogOut size={13} />
              Logout
            </motion.button>

            {/* Mobile toggle */}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="nb-mobile-toggle">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Bottom glow bar */}
        <div className="nb-glow-bar" />

        {/* MOBILE MENU */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="nb-mobile-menu"
            >
              {navItems.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`nb-mobile-link ${active ? "active" : ""}`}
                  >
                    <item.icon size={17} />
                    {item.label}
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="nb-mobile-link"
                style={{ color: "#f87171", border: "none", width: "100%", textAlign: "left" }}
              >
                <LogOut size={17} />
                Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <style>{`
        .nb-main {
          position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
          backdrop-filter: blur(24px);
          border-bottom: 1px solid rgba(34,197,94,0.15);
          transition: background 0.3s ease;
        }
        .nb-shimmer {
          position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(34,197,94,0.5), transparent);
        }
        .nb-container {
          max-width: 1400px; margin: 0 auto;
          padding: 0 16px; height: 56px;
          display: flex; align-items: center;
          justify-content: space-between; gap: 10px;
        }
        .nb-logo {
          display: flex; align-items: center; gap: 8px;
          text-decoration: none; flex-shrink: 0;
        }
        .nb-logo-icon {
          width: 30px; height: 30px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .nb-logo-text {
          font-size: 16px; font-weight: 800; letter-spacing: -0.3px;
          background: linear-gradient(135deg, #22c55e, #4ade80);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }
        .nb-links-row {
          display: flex; align-items: center; gap: 1px;
          background: rgba(255,255,255,0.03);
          border: 0.5px solid rgba(255,255,255,0.07);
          border-radius: 11px; padding: 4px; flex: 1;
          max-width: 740px; margin: 0 10px;
        }
        .nb-link {
          display: flex; align-items: center; gap: 4px;
          padding: 5px 8px; border-radius: 7px;
          font-size: 11.5px; font-weight: 500;
          color: rgba(255,255,255,0.5);
          text-decoration: none; white-space: nowrap;
          flex: 1; justify-content: center;
          transition: all 0.15s ease;
        }
        .nb-link:hover { color: rgba(255,255,255,0.9); background: rgba(255,255,255,0.07); }
        .nb-link.active {
          color: #22c55e;
          background: rgba(34,197,94,0.12);
          box-shadow: inset 0 1px 0 rgba(34,197,94,0.2), 0 1px 10px rgba(34,197,94,0.12);
        }
        .nb-right {
          display: flex; align-items: center; gap: 7px; flex-shrink: 0;
        }
        .nb-icon-btn {
          width: 30px; height: 30px; border-radius: 8px;
          border: 0.5px solid rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.04);
          color: rgba(255,255,255,0.65);
          display: flex; align-items: center; justify-content: center; cursor: pointer;
          transition: all 0.15s;
        }
        .nb-icon-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .nb-bell-wrap { position: relative; cursor: pointer; }
        .nb-badge {
          position: absolute; top: -5px; right: -5px;
          background: #ef4444; color: #fff;
          font-size: 9px; font-weight: 800;
          padding: 2px 5px; border-radius: 20px;
          box-shadow: 0 0 8px rgba(239,68,68,0.6);
          border: 1.5px solid rgba(10,10,20,0.9);
        }
        .nb-user { display: flex; align-items: center; gap: 7px; }
        .nb-avatar {
          width: 30px; height: 30px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          border-radius: 8px; color: #000;
          font-weight: 800; font-size: 13px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 10px rgba(34,197,94,0.3);
        }
        .nb-name { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.8); }
        .nb-admin-badge {
          font-size: 10px; padding: 2px 7px; border-radius: 12px;
          background: rgba(157,78,221,0.15); border: 1px solid rgba(157,78,221,0.4);
          color: #9d4edd; font-weight: 600;
        }
        .nb-logout {
          display: flex; align-items: center; gap: 5px;
          padding: 5px 11px;
          background: rgba(239,68,68,0.08);
          border: 0.5px solid rgba(239,68,68,0.25);
          border-radius: 8px; color: #f87171;
          font-size: 12px; font-weight: 600; cursor: pointer;
          transition: all 0.15s;
        }
        .nb-logout:hover { background: rgba(239,68,68,0.15); }
        .nb-glow-bar {
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(34,197,94,0.4), rgba(74,222,128,0.6), rgba(34,197,94,0.4), transparent);
        }
        .nb-mobile-toggle {
          display: none; width: 30px; height: 30px;
          background: rgba(255,255,255,0.04);
          border: 0.5px solid rgba(255,255,255,0.1);
          border-radius: 8px; color: rgba(255,255,255,0.7);
          align-items: center; justify-content: center; cursor: pointer;
        }
        .nb-mobile-menu {
          overflow: hidden;
          border-top: 1px solid rgba(34,197,94,0.1);
          background: rgba(10,10,20,0.98);
        }
        .nb-mobile-link {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 20px; font-size: 14px; font-weight: 500;
          color: rgba(255,255,255,0.6); text-decoration: none;
          transition: all 0.15s; background: transparent;
          cursor: pointer;
        }
        .nb-mobile-link:hover, .nb-mobile-link.active {
          color: #22c55e; background: rgba(34,197,94,0.07);
        }
        @media (max-width: 1100px) { .nb-name, .nb-admin-badge { display: none; } }
        @media (max-width: 900px) {
          .nb-links-row { display: none; }
          .nb-mobile-toggle { display: flex; }
          .nb-logout { display: none; }
        }
        @media (max-width: 480px) { .nb-logo-text { font-size: 14px; } }
      `}</style>
    </>
  );
};

export default Navbar;