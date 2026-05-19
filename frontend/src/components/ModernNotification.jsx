import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "../context/NotificationContext";
import { useEffect, useRef } from "react";
import {
  CheckCircle, AlertTriangle, Bell, XCircle,
  X, Clock, TrendingUp
} from "lucide-react";

// ─── Type config ───────────────────────────────────────────────
const TYPE_CONFIG = {
  success: {
    border:       "rgba(34,197,94,0.22)",
    bg:           "rgba(34,197,94,0.07)",
    iconBg:       "rgba(34,197,94,0.15)",
    iconBorder:   "rgba(34,197,94,0.3)",
    iconColor:    "#4ade80",
    titleColor:   "#4ade80",
    progressColor:"rgba(34,197,94,0.55)",
    barColors:    ["transparent","#22c55e","#4ade80","#22c55e","transparent"],
    Icon:         CheckCircle,
  },
  warning: {
    border:       "rgba(251,191,36,0.22)",
    bg:           "rgba(251,191,36,0.07)",
    iconBg:       "rgba(251,191,36,0.12)",
    iconBorder:   "rgba(251,191,36,0.3)",
    iconColor:    "#fbbf24",
    titleColor:   "#fbbf24",
    progressColor:"rgba(251,191,36,0.55)",
    barColors:    ["transparent","#f59e0b","#fbbf24","#f59e0b","transparent"],
    Icon:         AlertTriangle,
  },
  info: {
    border:       "rgba(99,102,241,0.22)",
    bg:           "rgba(99,102,241,0.07)",
    iconBg:       "rgba(99,102,241,0.15)",
    iconBorder:   "rgba(99,102,241,0.3)",
    iconColor:    "#818cf8",
    titleColor:   "#818cf8",
    progressColor:"rgba(99,102,241,0.55)",
    barColors:    ["transparent","#6366f1","#818cf8","#6366f1","transparent"],
    Icon:         Bell,
  },
  error: {
    border:       "rgba(239,68,68,0.22)",
    bg:           "rgba(239,68,68,0.07)",
    iconBg:       "rgba(239,68,68,0.12)",
    iconBorder:   "rgba(239,68,68,0.3)",
    iconColor:    "#f87171",
    titleColor:   "#f87171",
    progressColor:"rgba(239,68,68,0.55)",
    barColors:    ["transparent","#ef4444","#f87171","#ef4444","transparent"],
    Icon:         XCircle,
  },
};

const AUTO_DISMISS_MS = 5000;

// ─── Single notification card ──────────────────────────────────
const NotifCard = ({ id, type = "info", title, message, timestamp, onDismiss }) => {
  const cfg = TYPE_CONFIG[type] || TYPE_CONFIG.info;
  const { Icon } = cfg;
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setTimeout(() => onDismiss(id), AUTO_DISMISS_MS);
    return () => clearTimeout(timerRef.current);
  }, [id, onDismiss]);

  const barGradient = `linear-gradient(90deg, ${cfg.barColors.join(",")})`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 50, scale: 0.88 }}
      animate={{ opacity: 1, x: 0,  scale: 1      }}
      exit={{   opacity: 0, x: 50,  scale: 0.92   }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      whileHover={{ x: -3, scale: 1.012 }}
      style={{
        position: "relative",
        overflow: "hidden",
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        borderRadius: 18,
        fontFamily: "'Inter', sans-serif",
        cursor: "default",
      }}
    >
      {/* Top shimmer bar */}
      <div style={{ height: 3, background: barGradient }} />

      {/* Body */}
      <div style={{ padding: "14px 16px 16px", display: "flex", gap: 13, alignItems: "flex-start" }}>

        {/* Icon */}
        <div style={{
          width: 40, height: 40, borderRadius: 11, flexShrink: 0,
          background: cfg.iconBg, border: `1px solid ${cfg.iconBorder}`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={18} color={cfg.iconColor} />
        </div>

        {/* Text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 800, color: cfg.titleColor,
            letterSpacing: "-0.2px", marginBottom: 3,
          }}>
            {title}
          </div>
          <div style={{
            fontSize: 12, color: "rgba(255,255,255,0.45)",
            lineHeight: 1.55,
          }}>
            {message}
          </div>
          {timestamp && (
            <div style={{
              display: "flex", alignItems: "center", gap: 4,
              fontSize: 10, color: "rgba(255,255,255,0.22)", marginTop: 6,
            }}>
              <Clock size={9} />
              {timestamp}
            </div>
          )}
        </div>

        {/* Close btn */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => { clearTimeout(timerRef.current); onDismiss(id); }}
          aria-label="Close notification"
          style={{
            width: 22, height: 22, borderRadius: 6, flexShrink: 0,
            border: "none", background: "rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.3)", cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}
        >
          <X size={11} />
        </motion.button>
      </div>

      {/* Bottom progress bar */}
      <motion.div
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: AUTO_DISMISS_MS / 1000, ease: "linear" }}
        style={{
          position: "absolute", bottom: 0, left: 0,
          height: 2, background: cfg.progressColor,
          borderRadius: "0 0 18px 18px",
        }}
      />
    </motion.div>
  );
};

// ─── Container — renders all active notifications ──────────────
const ModernNotification = () => {
  const { notifications, dismissNotification } = useNotifications();

  return (
    <div style={{
      position: "fixed",
      top: 76,        // just below navbar
      right: 20,
      width: 340,
      zIndex: 9999,
      display: "flex",
      flexDirection: "column",
      gap: 10,
      pointerEvents: "none",   // clicks pass through gaps
    }}>
      <AnimatePresence initial={false}>
        {notifications.map((n) => (
          <div key={n.id} style={{ pointerEvents: "auto" }}>
            <NotifCard
              id={n.id}
              type={n.type}          // "success" | "warning" | "info" | "error"
              title={n.title}
              message={n.message}
              timestamp={n.timestamp}
              onDismiss={dismissNotification}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ModernNotification;