import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, Trash2, Plus, Clock, Repeat, Dumbbell,
  Apple, Target, CheckCircle, AlertTriangle, X, Tag
} from "lucide-react";

const API = "http://localhost:5000/api";

// ─── Toast System ──────────────────────────────────────────────
const TOAST_TYPES = {
  success: {
    border: "rgba(34,197,94,0.25)", bg: "rgba(34,197,94,0.08)",
    iconBg: "rgba(34,197,94,0.15)", iconBorder: "rgba(34,197,94,0.3)",
    iconColor: "#4ade80", titleColor: "#4ade80", progressBg: "rgba(34,197,94,0.5)",
    Icon: CheckCircle,
  },
  error: {
    border: "rgba(239,68,68,0.25)", bg: "rgba(239,68,68,0.08)",
    iconBg: "rgba(239,68,68,0.12)", iconBorder: "rgba(239,68,68,0.3)",
    iconColor: "#f87171", titleColor: "#f87171", progressBg: "rgba(239,68,68,0.5)",
    Icon: Trash2,
  },
  warning: {
    border: "rgba(251,191,36,0.25)", bg: "rgba(251,191,36,0.08)",
    iconBg: "rgba(251,191,36,0.1)", iconBorder: "rgba(251,191,36,0.3)",
    iconColor: "#fbbf24", titleColor: "#fbbf24", progressBg: "rgba(251,191,36,0.5)",
    Icon: AlertTriangle,
  },
};

const Toast = ({ id, type, title, subtitle, onRemove }) => {
  const t = TOAST_TYPES[type];
  const { Icon } = t;

  useEffect(() => {
    const timer = setTimeout(() => onRemove(id), 3200);
    return () => clearTimeout(timer);
  }, [id, onRemove]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40, scale: 0.88 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      style={{
        position: "relative", overflow: "hidden",
        background: t.bg, border: `1px solid ${t.border}`,
        borderRadius: 16, padding: "14px 18px",
        display: "flex", alignItems: "center", gap: 14,
        marginBottom: 10, fontFamily: "'Inter', sans-serif",
      }}
    >
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: t.iconBg, border: `1px solid ${t.iconBorder}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon size={18} color={t.iconColor} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: t.titleColor }}>{title}</div>
        {subtitle && (
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>{subtitle}</div>
        )}
      </div>
      <button
        onClick={() => onRemove(id)}
        style={{ background: "none", border: "none", color: "rgba(255,255,255,0.25)", cursor: "pointer", padding: 4 }}
        aria-label="Close notification"
      >
        <X size={14} />
      </button>
      {/* Progress bar */}
      <motion.div
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: 3.2, ease: "linear" }}
        style={{
          position: "absolute", bottom: 0, left: 0, height: 2,
          background: t.progressBg, borderRadius: "0 0 16px 16px",
        }}
      />
    </motion.div>
  );
};

// ─── Type config ───────────────────────────────────────────────
const TYPES = [
  { value: "workout", label: "Workout", Icon: Dumbbell,
    accent: "#818cf8", accentBg: "rgba(99,102,241,0.15)", accentBorder: "rgba(99,102,241,0.3)",
    badgeBg: "rgba(99,102,241,0.15)", badgeColor: "#a5b4fc",
    leftAccent: "rgba(99,102,241,0.7)" },
  { value: "meal", label: "Meal", Icon: Apple,
    accent: "#4ade80", accentBg: "rgba(34,197,94,0.12)", accentBorder: "rgba(34,197,94,0.25)",
    badgeBg: "rgba(34,197,94,0.12)", badgeColor: "#4ade80",
    leftAccent: "rgba(34,197,94,0.7)" },
  { value: "goal", label: "Goal", Icon: Target,
    accent: "#fbbf24", accentBg: "rgba(251,191,36,0.12)", accentBorder: "rgba(251,191,36,0.25)",
    badgeBg: "rgba(251,191,36,0.1)", badgeColor: "#fbbf24",
    leftAccent: "rgba(251,191,36,0.7)" },
];

const getType = (val) => TYPES.find((t) => t.value === val) || TYPES[0];

// ─── Main Component ────────────────────────────────────────────
const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [form, setForm] = useState({ type: "workout", title: "", time: "", repeat: "daily" });
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => { fetchReminders(); }, []);

  const fetchReminders = async () => {
    try {
      const { data } = await axios.get(`${API}/reminders`);
      setReminders(data);
    } catch {}
  };

  const addToast = useCallback((type, title, subtitle) => {
    const id = Date.now();
    setToasts((prev) => [{ id, type, title, subtitle }, ...prev]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const createReminder = async () => {
    if (!form.title || !form.time) {
      addToast("warning", "Missing fields", "Please fill in title and time");
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/reminders`, form);
      setForm({ type: "workout", title: "", time: "", repeat: "daily" });
      fetchReminders();
      addToast("success", "Reminder Added!", `${form.title} scheduled for ${form.time}`);
    } catch (err) {
      addToast("error", "Failed to add", err.response?.data?.message || "Server error");
    } finally {
      setLoading(false);
    }
  };

  const deleteReminder = async (id, title) => {
    try {
      await axios.delete(`${API}/reminders/${id}`);
      setReminders((prev) => prev.filter((r) => r._id !== id));
      addToast("error", "Reminder Deleted", `"${title}" removed from schedule`);
    } catch {
      addToast("warning", "Delete failed", "Could not remove reminder");
    }
  };

  const activeCount = reminders.length;

  return (
    <div style={S.page}>
      {/* Toast container — top right fixed */}
      <div style={S.toastContainer}>
        <AnimatePresence>
          {toasts.map((t) => (
            <Toast key={t.id} {...t} onRemove={removeToast} />
          ))}
        </AnimatePresence>
      </div>

      <div style={S.inner}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          style={S.header}
        >
          <div style={S.titleRow}>
            <motion.div
              style={S.titleIcon}
              animate={{ boxShadow: ["0 0 0px rgba(99,102,241,0.3)", "0 0 18px rgba(99,102,241,0.55)", "0 0 0px rgba(99,102,241,0.3)"] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            >
              <Bell size={20} color="#818cf8" />
            </motion.div>
            <div>
              <h1 style={S.h1}>Reminders</h1>
              <p style={S.subtitle}>Manage your fitness schedule</p>
            </div>
          </div>
          <div style={S.statRow}>
            <div style={S.statCard}>
              <span style={S.statNum}>{activeCount}</span>
              <small style={S.statLabel}>Active</small>
            </div>
          </div>
        </motion.div>

        {/* Form card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          style={S.formCard}
          whileHover={{ rotateX: 0.5, rotateY: -0.5 }}
        >
          <div style={S.topBar} />
          <div style={S.formInner}>

            {/* Type picker */}
            <div style={S.fieldLabel}><Tag size={12} color="#6366f1" />Reminder type</div>
            <div style={S.typeGrid}>
              {TYPES.map((t) => {
                const active = form.type === t.value;
                return (
                  <motion.button
                    key={t.value}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setForm({ ...form, type: t.value })}
                    style={{
                      ...S.typeBtn,
                      ...(active
                        ? { background: t.accentBg, borderColor: t.accentBorder }
                        : {}),
                    }}
                  >
                    <t.Icon size={18} color={active ? t.accent : "rgba(255,255,255,0.3)"} />
                    <span style={{ fontSize: 11, fontWeight: 600, color: active ? t.accent : "rgba(255,255,255,0.3)" }}>
                      {t.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Title + Time */}
            <div style={S.fieldLabel}><Clock size={12} color="#6366f1" />Details</div>
            <div style={S.inputRow}>
              <input
                style={S.input}
                placeholder="Reminder title..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                onFocus={(e) => Object.assign(e.target.style, S.inputFocus)}
                onBlur={(e) => Object.assign(e.target.style, S.input)}
              />
              <input
                type="time"
                style={{ ...S.input, colorScheme: "dark" }}
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                onFocus={(e) => Object.assign(e.target.style, S.inputFocus)}
                onBlur={(e) => Object.assign(e.target.style, S.input)}
              />
            </div>

            {/* Repeat */}
            <div style={S.fieldLabel}><Repeat size={12} color="#6366f1" />Frequency</div>
            <select
              style={{ ...S.input, marginBottom: 18, cursor: "pointer" }}
              value={form.repeat}
              onChange={(e) => setForm({ ...form, repeat: e.target.value })}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="weekdays">Weekdays</option>
              <option value="weekends">Weekends</option>
            </select>

            <motion.button
              onClick={createReminder}
              disabled={loading}
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.97 }}
              style={{ ...S.addBtn, opacity: loading ? 0.7 : 1 }}
            >
              <Plus size={16} />
              {loading ? "Adding..." : "Add Reminder"}
            </motion.button>
          </div>
        </motion.div>

        {/* List */}
        <div style={S.sectionTitle}>
          <span>Scheduled reminders</span>
          <div style={S.sectionLine} />
        </div>

        <AnimatePresence>
          {reminders.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={S.empty}
            >
              <Bell size={28} color="rgba(255,255,255,0.12)" />
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.25)", marginTop: 10 }}>
                No reminders yet. Add one above!
              </p>
            </motion.div>
          )}

          {reminders.map((r, i) => {
            const tc = getType(r.type);
            return (
              <motion.div
                key={r._id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
                whileHover={{ x: 4, borderColor: "rgba(255,255,255,0.14)" }}
                style={S.item}
              >
                {/* Left accent */}
                <div style={{ width: 3, alignSelf: "stretch", borderRadius: 2, background: tc.leftAccent, flexShrink: 0 }} />

                {/* Icon */}
                <div style={{ ...S.itemIcon, background: tc.accentBg, border: `1px solid ${tc.accentBorder}` }}>
                  <tc.Icon size={17} color={tc.accent} />
                </div>

                {/* Body */}
                <div style={S.itemBody}>
                  <div style={S.itemTitle}>{r.title}</div>
                  <div style={S.itemMeta}>
                    <span style={{ ...S.badge, background: tc.badgeBg, color: tc.badgeColor }}>
                      {r.type}
                    </span>
                    <span style={S.metaChip}><Clock size={10} />{r.time}</span>
                    <span style={S.metaChip}><Repeat size={10} />{r.repeat}</span>
                  </div>
                </div>

                {/* Delete */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteReminder(r._id, r.title)}
                  style={S.delBtn}
                  aria-label="Delete reminder"
                >
                  <Trash2 size={13} />
                </motion.button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ─── Styles ────────────────────────────────────────────────────
const S = {
  page: {
    minHeight: "100vh",
    background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(99,102,241,0.13) 0%, transparent 65%), #090912",
    fontFamily: "'Inter', sans-serif",
    position: "relative",
  },
  toastContainer: {
    position: "fixed", top: 80, right: 24, zIndex: 9999, width: 340,
  },
  inner: { maxWidth: 700, margin: "0 auto", padding: "40px 24px" },

  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 },
  titleRow: { display: "flex", alignItems: "center", gap: 14 },
  titleIcon: {
    width: 44, height: 44, borderRadius: 13, flexShrink: 0,
    background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  h1: { fontSize: 24, fontWeight: 800, color: "#fff", letterSpacing: -0.5, margin: 0 },
  subtitle: { fontSize: 12, color: "rgba(255,255,255,0.35)", margin: "3px 0 0" },
  statRow: { display: "flex", gap: 8 },
  statCard: {
    padding: "6px 18px", borderRadius: 20, textAlign: "center",
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
  },
  statNum: { display: "block", fontSize: 18, fontWeight: 800, color: "#fff" },
  statLabel: { fontSize: 10, color: "rgba(255,255,255,0.35)", fontWeight: 500 },

  formCard: {
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 20, overflow: "hidden", marginBottom: 28,
  },
  topBar: { height: 3, background: "linear-gradient(90deg, transparent, #6366f1, #818cf8, #6366f1, transparent)" },
  formInner: { padding: 24 },
  fieldLabel: {
    display: "flex", alignItems: "center", gap: 6,
    fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.4)",
    letterSpacing: "0.6px", textTransform: "uppercase", marginBottom: 10,
  },
  typeGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 },
  typeBtn: {
    padding: "12px 8px", borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.03)",
    cursor: "pointer", display: "flex", flexDirection: "column",
    alignItems: "center", gap: 6, fontFamily: "'Inter', sans-serif", transition: "all 0.2s",
  },
  inputRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 },
  input: {
    width: "100%", padding: "12px 14px", borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.09)", background: "rgba(255,255,255,0.04)",
    color: "#fff", fontSize: 13, fontFamily: "'Inter', sans-serif", outline: "none",
    transition: "all 0.2s", marginBottom: 0,
  },
  inputFocus: {
    borderColor: "rgba(99,102,241,0.5)", background: "rgba(99,102,241,0.06)",
    boxShadow: "0 0 0 3px rgba(99,102,241,0.1)",
  },
  addBtn: {
    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
    width: "100%", padding: 13, borderRadius: 12, border: "none",
    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
    color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
    fontFamily: "'Inter', sans-serif",
  },

  sectionTitle: {
    display: "flex", alignItems: "center", gap: 10,
    fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.35)",
    letterSpacing: "0.6px", textTransform: "uppercase", marginBottom: 14,
  },
  sectionLine: { flex: 1, height: 1, background: "rgba(255,255,255,0.06)" },

  item: {
    background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 16, padding: "14px 16px", marginBottom: 10,
    display: "flex", alignItems: "center", gap: 14, cursor: "default",
  },
  itemIcon: {
    width: 40, height: 40, borderRadius: 11, flexShrink: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  itemBody: { flex: 1, minWidth: 0 },
  itemTitle: { fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 5 },
  itemMeta: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" },
  badge: { padding: "2px 9px", borderRadius: 20, fontSize: 10, fontWeight: 700 },
  metaChip: {
    display: "flex", alignItems: "center", gap: 4,
    fontSize: 11, color: "rgba(255,255,255,0.35)",
  },
  delBtn: {
    width: 32, height: 32, borderRadius: 9, flexShrink: 0,
    border: "1px solid rgba(239,68,68,0.2)", background: "rgba(239,68,68,0.06)",
    color: "rgba(239,68,68,0.55)", display: "flex", alignItems: "center",
    justifyContent: "center", cursor: "pointer",
  },
  empty: {
    display: "flex", flexDirection: "column", alignItems: "center",
    padding: "48px 0", opacity: 0.8,
  },
};

export default Reminders;