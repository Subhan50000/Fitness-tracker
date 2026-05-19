import { useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  MessageSquare, Send, Bug, Lightbulb, HelpCircle,
  Lock, CheckCircle, Tag, AlignLeft, Type, RefreshCw
} from "lucide-react";

const API = "http://localhost:5000/api";

const TYPES = [
  { value: "bug",     label: "Bug Report", icon: Bug },
  { value: "feature", label: "Feature",    icon: Lightbulb },
  { value: "other",   label: "General",    icon: HelpCircle },
];

const Support = () => {
  const [form, setForm]       = useState({ subject: "", message: "", type: "bug" });
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/support`, form);
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Error sending message");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm({ subject: "", message: "", type: "bug" });
    setSent(false);
  };

  return (
    <div style={styles.page}>
      <motion.div
        style={styles.card}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ rotateX: 1, rotateY: -1, scale: 1.005 }}
      >
        {/* Top shimmer bar */}
        <div style={styles.topBar} />

        <div style={styles.inner}>
          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
              >
                {/* Header */}
                <div style={styles.header}>
                  <motion.div
                    style={styles.iconWrap}
                    animate={{ boxShadow: ["0 0 0px rgba(99,102,241,0.3)", "0 0 18px rgba(99,102,241,0.5)", "0 0 0px rgba(99,102,241,0.3)"] }}
                    transition={{ duration: 2.5, repeat: Infinity }}
                  >
                    <MessageSquare size={22} color="#818cf8" />
                  </motion.div>
                  <div>
                    <h2 style={styles.title}>Support & Feedback</h2>
                    <p style={styles.subtitle}>We typically reply within 24 hours</p>
                    <span style={styles.badge}>
                      <CheckCircle size={10} />
                      Team online
                    </span>
                  </div>
                </div>

                {/* Type selector */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <label style={styles.label}>
                    <Tag size={12} color="#6366f1" />
                    Type
                  </label>
                  <div style={styles.typeGrid}>
                    {TYPES.map((t) => {
                      const active = form.type === t.value;
                      return (
                        <motion.button
                          key={t.value}
                          type="button"
                          onClick={() => setForm({ ...form, type: t.value })}
                          whileTap={{ scale: 0.96 }}
                          style={{
                            ...styles.typeBtn,
                            ...(active ? styles.typeBtnActive : {})
                          }}
                        >
                          <t.icon size={17} color={active ? "#a5b4fc" : "rgba(255,255,255,0.3)"} />
                          <span style={{ fontSize: 11, fontWeight: 600, color: active ? "#a5b4fc" : "rgba(255,255,255,0.3)" }}>
                            {t.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>

                <form onSubmit={handleSubmit}>
                  {/* Subject */}
                  <motion.div
                    style={{ marginBottom: 18, position: "relative" }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                  >
                    <label style={styles.label}>
                      <Type size={12} color="#6366f1" />
                      Subject
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      placeholder="Brief description of your issue..."
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      style={styles.input}
                      onFocus={(e) => Object.assign(e.target.style, styles.inputFocus)}
                      onBlur={(e) => Object.assign(e.target.style, styles.input)}
                    />
                    <span style={styles.charCount}>{form.subject.length}/80</span>
                  </motion.div>

                  {/* Message */}
                  <motion.div
                    style={{ marginBottom: 24, position: "relative" }}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.26 }}
                  >
                    <label style={styles.label}>
                      <AlignLeft size={12} color="#6366f1" />
                      Message
                    </label>
                    <textarea
                      required
                      maxLength={1000}
                      placeholder="Describe your issue or feedback in detail..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      style={styles.textarea}
                      onFocus={(e) => Object.assign(e.target.style, { ...styles.textarea, ...styles.inputFocus })}
                      onBlur={(e) => Object.assign(e.target.style, styles.textarea)}
                    />
                    <span style={styles.charCount}>{form.message.length}/1000</span>
                  </motion.div>

                  {/* Footer */}
                  <div style={styles.footer}>
                    <div style={styles.secure}>
                      <Lock size={12} color="rgba(99,102,241,0.6)" />
                      <span>Private & encrypted</span>
                    </div>
                    <motion.button
                      type="submit"
                      disabled={loading}
                      whileHover={{ scale: 1.03, y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
                    >
                      <Send size={14} />
                      {loading ? "Sending..." : "Send Message"}
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
                style={styles.successWrap}
              >
                <motion.div
                  style={styles.successIcon}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
                >
                  <CheckCircle size={30} color="#4ade80" />
                </motion.div>
                <h3 style={{ fontSize: 22, fontWeight: 800, color: "#fff", marginTop: 8 }}>Message Sent!</h3>
                <p style={{ fontSize: 14, color: "rgba(255,255,255,0.4)", textAlign: "center", lineHeight: 1.6, maxWidth: 300 }}>
                  Thanks for reaching out. Our team will get back to you within 24 hours.
                </p>
                <motion.button
                  onClick={reset}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  style={{ ...styles.btn, marginTop: 12 }}
                >
                  <RefreshCw size={14} />
                  Send Another
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.14) 0%, transparent 70%), #090912",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    padding: "60px 20px",
    fontFamily: "'Inter', sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: 660,
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
  },
  topBar: {
    height: 3,
    background: "linear-gradient(90deg, transparent, #6366f1, #818cf8, #6366f1, transparent)",
  },
  inner: { padding: "36px 36px 32px" },
  header: { display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 28 },
  iconWrap: {
    width: 48, height: 48, borderRadius: 14, flexShrink: 0,
    background: "rgba(99,102,241,0.15)",
    border: "1px solid rgba(99,102,241,0.3)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: -0.4, marginBottom: 4 },
  subtitle: { fontSize: 13, color: "rgba(255,255,255,0.4)", fontWeight: 400 },
  badge: {
    display: "inline-flex", alignItems: "center", gap: 5,
    padding: "3px 10px", borderRadius: 20, marginTop: 8,
    background: "rgba(99,102,241,0.12)",
    border: "0.5px solid rgba(99,102,241,0.3)",
    color: "#a5b4fc", fontSize: 11, fontWeight: 600,
  },
  label: {
    display: "flex", alignItems: "center", gap: 6,
    fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.45)",
    letterSpacing: "0.5px", textTransform: "uppercase",
    marginBottom: 8,
  },
  typeGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 20 },
  typeBtn: {
    padding: "10px 8px", borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.03)",
    cursor: "pointer", display: "flex", flexDirection: "column",
    alignItems: "center", gap: 5, transition: "all 0.2s",
    fontFamily: "'Inter', sans-serif",
  },
  typeBtnActive: {
    borderColor: "rgba(99,102,241,0.5)",
    background: "rgba(99,102,241,0.1)",
  },
  input: {
    width: "100%", padding: "13px 16px",
    borderRadius: 12, border: "1px solid rgba(255,255,255,0.09)",
    background: "rgba(255,255,255,0.04)",
    color: "#fff", fontSize: 14, fontFamily: "'Inter', sans-serif",
    outline: "none", transition: "all 0.25s",
  },
  inputFocus: {
    borderColor: "rgba(99,102,241,0.6)",
    background: "rgba(99,102,241,0.06)",
    boxShadow: "0 0 0 3px rgba(99,102,241,0.12)",
  },
  textarea: {
    width: "100%", padding: "13px 16px",
    borderRadius: 12, border: "1px solid rgba(255,255,255,0.09)",
    background: "rgba(255,255,255,0.04)",
    color: "#fff", fontSize: 14, fontFamily: "'Inter', sans-serif",
    outline: "none", transition: "all 0.25s",
    minHeight: 130, resize: "none", lineHeight: 1.6,
  },
  charCount: {
    position: "absolute", bottom: 12, right: 14,
    fontSize: 11, color: "rgba(255,255,255,0.2)", pointerEvents: "none",
  },
  footer: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 },
  secure: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "rgba(255,255,255,0.3)" },
  btn: {
    display: "flex", alignItems: "center", gap: 8,
    padding: "13px 28px", borderRadius: 12, border: "none",
    background: "linear-gradient(135deg, #6366f1, #4f46e5)",
    color: "#fff", fontSize: 14, fontWeight: 700,
    cursor: "pointer", fontFamily: "'Inter', sans-serif",
  },
  successWrap: {
    display: "flex", flexDirection: "column",
    alignItems: "center", padding: "40px 20px", gap: 12,
  },
  successIcon: {
    width: 64, height: 64, borderRadius: "50%",
    background: "rgba(34,197,94,0.12)",
    border: "1px solid rgba(34,197,94,0.3)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
};

export default Support;