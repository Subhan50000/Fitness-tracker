import { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
} from "framer-motion";
import {
  FileText,
  Download,
  Calendar,
  TrendingUp,
  Utensils,
  FileSpreadsheet,
  Zap,
  Clock,
  ChevronRight,
} from "lucide-react";

const API = "http://localhost:5000/api";

const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=sans:wght@700;800;900&family=sans-serifSpace+Mono:wght@400;700&display=swap');

  :root {
    --c-bg:      #060610;
    --c-surface: #0d0d1f;
    --c-card:    #111124;
    --c-border:  rgba(255,255,255,0.06);
    --c-purple:  #9d4edd;
    --c-indigo:  #6366f1;
    --c-cyan:    #22d3ee;
    --c-green:   #4ade80;
    --c-amber:   #fbbf24;
    --c-pink:    #f472b6;
    --c-red:     #f87171;
    --font-head: 'Syne', sans-serif;
    --font-mono: 'Space Mono', monospace;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--c-bg); color: #e2e8f0; font-family: var(--font-mono); }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--c-purple); border-radius: 2px; }

  .rp-cosmos {
    position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden;
  }
  .rp-cosmos::before {
    content: '';
    position: absolute; inset: 0;
    background:
      radial-gradient(ellipse 80% 50% at 20% 10%, rgba(99,102,241,0.12) 0%, transparent 60%),
      radial-gradient(ellipse 60% 40% at 80% 80%, rgba(157,78,221,0.10) 0%, transparent 55%),
      radial-gradient(ellipse 40% 60% at 50% 50%, rgba(34,211,238,0.04) 0%, transparent 70%);
    animation: cosmosPulse 8s ease-in-out infinite alternate;
  }
  .rp-cosmos::after {
    content: '';
    position: absolute; inset: 0;
    background-image:
      radial-gradient(1px 1px at 15% 25%, rgba(255,255,255,0.6) 0%, transparent 100%),
      radial-gradient(1px 1px at 75% 15%, rgba(255,255,255,0.4) 0%, transparent 100%),
      radial-gradient(1px 1px at 40% 70%, rgba(255,255,255,0.5) 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 30% 85%, rgba(157,78,221,0.8) 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 60% 40%, rgba(99,102,241,0.7) 0%, transparent 100%);
    animation: starsFloat 15s linear infinite;
  }
  @keyframes cosmosPulse {
    0%   { opacity: 0.7; transform: scale(1); }
    100% { opacity: 1;   transform: scale(1.05); }
  }
  @keyframes starsFloat {
    0%   { transform: translateY(0); }
    100% { transform: translateY(-20px); }
  }

  .rp-grid {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    background-image:
      linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px);
    background-size: 60px 60px;
    mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%);
  }

  .rp-orb {
    position: fixed; border-radius: 50%; pointer-events: none; z-index: 0;
    filter: blur(80px);
  }
  .rp-orb-1 {
    width: 500px; height: 500px; top: -200px; left: -150px;
    background: radial-gradient(circle, rgba(157,78,221,0.15), transparent 70%);
    animation: orbDrift1 12s ease-in-out infinite alternate;
  }
  .rp-orb-2 {
    width: 400px; height: 400px; bottom: -100px; right: -100px;
    background: radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%);
    animation: orbDrift2 10s ease-in-out infinite alternate;
  }
  @keyframes orbDrift1 {
    0%   { transform: translate(0,0) scale(1); }
    100% { transform: translate(80px,60px) scale(1.1); }
  }
  @keyframes orbDrift2 {
    0%   { transform: translate(0,0) scale(1); }
    100% { transform: translate(-60px,-40px) scale(1.08); }
  }

  .holo-card {
    position: relative; transform-style: preserve-3d;
    transition: transform 0.1s ease-out; border-radius: 24px;
  }
  .holo-card::before {
    content: ''; position: absolute; inset: 0; border-radius: 24px; z-index: 1;
    background: linear-gradient(135deg, rgba(255,255,255,0.04) 0%, transparent 50%, rgba(255,255,255,0.02) 100%);
    pointer-events: none;
  }
  .holo-card::after {
    content: ''; position: absolute; inset: -1px; border-radius: 25px; z-index: -1;
    background: linear-gradient(135deg, rgba(157,78,221,0.4), rgba(99,102,241,0.2), transparent, rgba(34,211,238,0.1));
    opacity: 0; transition: opacity 0.3s ease;
  }
  .holo-card:hover::after { opacity: 1; }

  .scan-line {
    position: absolute; inset: 0; border-radius: inherit; pointer-events: none; overflow: hidden;
  }
  .scan-line::after {
    content: ''; position: absolute; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, rgba(157,78,221,0.6), rgba(99,102,241,0.8), rgba(34,211,238,0.6), transparent);
    animation: scanMove 3s linear infinite; opacity: 0;
  }
  .holo-card:hover .scan-line::after { opacity: 1; }
  @keyframes scanMove {
    0%   { top: -2px; }
    100% { top: 100%; }
  }

  .pulse-ring {
    position: relative; display: inline-flex; align-items: center; justify-content: center;
  }
  .pulse-ring::before, .pulse-ring::after {
    content: ''; position: absolute; border-radius: 50%;
    border: 1px solid var(--c-purple);
    animation: pulseOut 2s ease-out infinite; opacity: 0;
  }
  .pulse-ring::after { animation-delay: 1s; }
  @keyframes pulseOut {
    0%   { transform: scale(0.8); opacity: 0.8; }
    100% { transform: scale(2.2); opacity: 0; }
  }

  .rp-type-card {
    position: relative; overflow: hidden; border-radius: 20px;
    cursor: pointer; transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
    border: 1px solid rgba(255,255,255,0.07);
    background: rgba(255,255,255,0.03);
  }
  .rp-type-card:hover { transform: translateY(-4px); }
  .rp-type-card.active { transform: translateY(-4px); }

  .rp-type-shimmer {
    position: absolute; inset: 0;
    background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%);
    transform: translateX(-100%);
  }
  .rp-type-card:hover .rp-type-shimmer, .rp-type-card.active .rp-type-shimmer {
    transform: translateX(100%);
    transition: transform 0.6s ease;
  }

  .rp-date-input {
    width: 100%;
    padding: 13px 16px;
    border-radius: 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    color: #e2e8f0;
    font-size: 13px;
    font-family: var(--font-mono);
    outline: none;
    transition: all 0.3s ease;
    cursor: pointer;
  }
  .rp-date-input:focus {
    background: rgba(157,78,221,0.06);
    box-shadow: 0 0 0 2px rgba(157,78,221,0.25), 0 0 20px rgba(157,78,221,0.1);
  }
  .rp-date-input::-webkit-calendar-picker-indicator {
    filter: invert(1); opacity: 0.4; cursor: pointer;
  }

  .rp-btn {
    position: relative; overflow: hidden;
    display: flex; align-items: center; justify-content: center; gap: 10px;
    padding: 16px 24px; border-radius: 16px;
    font-family: var(--font-mono); font-weight: 700; font-size: 13px; color: #fff;
    border: none; cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .rp-btn:hover { transform: translateY(-3px) scale(1.02); }
  .rp-btn:active { transform: scale(0.97); }
  .rp-btn .btn-shine {
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
    transform: translateX(-100%) skewX(-15deg);
    animation: btnShine 2.5s ease-in-out infinite;
  }
  @keyframes btnShine {
    0%   { transform: translateX(-100%) skewX(-15deg); }
    40%  { transform: translateX(200%) skewX(-15deg); }
    100% { transform: translateX(200%) skewX(-15deg); }
  }

  .rp-history-row {
    position: relative; overflow: hidden; border-radius: 16px;
    border: 1px solid rgba(255,255,255,0.06);
    background: linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
    transition: all 0.25s ease;
  }
  .rp-history-row:hover {
    border-color: rgba(157,78,221,0.25);
    box-shadow: 0 8px 32px rgba(157,78,221,0.08);
    transform: translateX(4px);
  }

  .cursor-blink {
    display: inline-block; width: 2px; height: 1em;
    background: var(--c-purple); margin-left: 2px; vertical-align: text-bottom;
    animation: cursorBlink 1s step-end infinite;
  }
  @keyframes cursorBlink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }

  @keyframes iconSpin {
    0%   { transform: rotateY(0deg); }
    100% { transform: rotateY(360deg); }
  }
  .icon-spin { animation: iconSpin 4s linear infinite; }

  .tag-pill {
    display: inline-flex; align-items: center;
    padding: 4px 12px; border-radius: 20px;
    font-size: 11px; font-weight: 700; font-family: var(--font-mono);
  }

  .progress-bar-track {
    height: 4px; border-radius: 2px; background: rgba(255,255,255,0.06); overflow: hidden;
  }

  .empty-state {
    border-radius: 28px; padding: 80px 40px; text-align: center;
    background: rgba(255,255,255,0.015);
    border: 1px dashed rgba(255,255,255,0.07);
  }
  .empty-icon {
    width: 80px; height: 80px; border-radius: 50%;
    background: rgba(157,78,221,0.1); border: 1px solid rgba(157,78,221,0.2);
    display: flex; align-items: center; justify-content: center;
    margin: 0 auto 20px;
    animation: emptyFloat 3s ease-in-out infinite;
  }
  @keyframes emptyFloat {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    33%       { transform: translateY(-8px) rotate(3deg); }
    66%       { transform: translateY(-4px) rotate(-2deg); }
  }
`;

let stylesInjected = false;
function injectStyles() {
  if (stylesInjected) return;
  stylesInjected = true;
  const el = document.createElement("style");
  el.textContent = GLOBAL_STYLES;
  document.head.appendChild(el);
}

/* ─── TiltCard ─── */
const TiltCard = ({ children, className = "", intensity = 10 }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(
    useTransform(y, [-0.5, 0.5], [intensity, -intensity]),
    { stiffness: 300, damping: 30 },
  );
  const rotateY = useSpring(
    useTransform(x, [-0.5, 0.5], [-intensity, intensity]),
    { stiffness: 300, damping: 30 },
  );

  const handleMouse = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
      className={`holo-card ${className}`}
    >
      <div className="scan-line" />
      {children}
      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "inherit",
          pointerEvents: "none",
          zIndex: 2,
          background: useTransform(
            [
              useTransform(x, [-0.5, 0.5], ["0%", "100%"]),
              useTransform(y, [-0.5, 0.5], ["0%", "100%"]),
            ],
            ([gx, gy]) =>
              `radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.07) 0%, transparent 50%)`,
          ),
        }}
      />
    </motion.div>
  );
};

/* ─── Animated Counter ─── */
const AnimatedNumber = ({ value }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value || isNaN(value)) return;
    let start = 0;
    const end = parseFloat(value);
    const step = (end / 1000) * 16;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setDisplay(end);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{display}</span>;
};

/* ─── Report Type Card ─── */
const ReportTypeCard = ({
  value,
  label,
  desc,
  icon: Icon,
  color,
  gradient,
  selected,
  onSelect,
}) => (
  <motion.div
    className={`rp-type-card ${selected ? "active" : ""}`}
    onClick={() => onSelect(value)}
    whileTap={{ scale: 0.97 }}
    style={
      selected
        ? {
            background: `linear-gradient(135deg, ${color}18, ${color}08)`,
            border: `1px solid ${color}40`,
            boxShadow: `0 8px 32px ${color}20, inset 0 1px 0 rgba(255,255,255,0.05)`,
          }
        : {}
    }
  >
    <div className="rp-type-shimmer" />

    {selected && (
      <motion.div
        layoutId="activeBar"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: gradient,
          borderRadius: "20px 20px 0 0",
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ type: "spring", stiffness: 300 }}
      />
    )}

    <div style={{ padding: "24px 20px", position: "relative", zIndex: 1 }}>
      <motion.div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          marginBottom: 16,
          background: selected ? `${color}20` : "rgba(255,255,255,0.05)",
          border: selected
            ? `1px solid ${color}40`
            : "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: selected ? `0 0 20px ${color}30` : "none",
          transition: "all 0.3s ease",
        }}
        animate={{ rotateY: selected ? 360 : 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <Icon
          size={22}
          style={{
            color: selected ? color : "#4b5563",
            filter: selected ? `drop-shadow(0 0 6px ${color})` : "none",
            transition: "all 0.3s ease",
          }}
        />
      </motion.div>

      <h3
        style={{
          fontFamily: "var(--font-head)",
          fontSize: 16,
          fontWeight: 800,
          color: selected ? "#fff" : "#6b7280",
          marginBottom: 6,
          transition: "color 0.3s ease",
        }}
      >
        {label}
      </h3>
      <p
        style={{
          fontSize: 11,
          color: selected ? "#9ca3af" : "#374151",
          fontFamily: "var(--font-mono)",
          lineHeight: 1.6,
          transition: "color 0.3s ease",
        }}
      >
        {desc}
      </p>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: gradient,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 0 12px ${color}60`,
              fontSize: 12,
            }}
          >
            ✓
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </motion.div>
);

/* ─── Mini Stat Card ─── */
const MiniStat = ({ label, value, color, icon: Icon, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, type: "spring", stiffness: 200 }}
    style={{
      borderRadius: 16,
      padding: "16px 14px",
      textAlign: "center",
      background: `${color}08`,
      border: `1px solid ${color}1a`,
      position: "relative",
      overflow: "hidden",
    }}
    whileHover={{ scale: 1.04, background: `${color}12` }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 16,
        background: `radial-gradient(circle at center, ${color}10, transparent 70%)`,
      }}
    />
    {Icon && (
      <Icon
        size={16}
        style={{
          color,
          display: "block",
          margin: "0 auto 8px",
          filter: `drop-shadow(0 0 6px ${color})`,
        }}
      />
    )}
    <p
      style={{
        fontFamily: "var(--font-head)",
        fontSize: 22,
        fontWeight: 900,
        color,
        textShadow: `0 0 20px ${color}80`,
        marginBottom: 4,
        position: "relative",
      }}
    >
      <AnimatedNumber value={parseFloat(value)} />
    </p>
    <p
      style={{
        fontSize: 9,
        color: "#4b5563",
        fontFamily: "var(--font-mono)",
        textTransform: "uppercase",
        letterSpacing: 1,
        position: "relative",
      }}
    >
      {label}
    </p>
  </motion.div>
);

/* ═══════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════ */
const Reports = () => {
  useEffect(() => {
    injectStyles();
  }, []);

  const [type, setType] = useState("progress");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [generating, setGenerating] = useState(null);
  const [recentReports, setRecentReports] = useState([
    {
      id: 1,
      type: "progress",
      format: "PDF",
      date: "2025-01-15",
      size: "2.4 MB",
    },
    {
      id: 2,
      type: "nutrition",
      format: "CSV",
      date: "2025-01-12",
      size: "840 KB",
    },
    {
      id: 3,
      type: "progress",
      format: "CSV",
      date: "2025-01-08",
      size: "1.1 MB",
    },
  ]);

  const reportTypes = [
    {
      value: "progress",
      label: "Progress Report",
      desc: "Weight, body fat, muscle mass, performance metrics & mood trends over time",
      icon: TrendingUp,
      color: "#9d4edd",
      gradient: "linear-gradient(135deg, #9d4edd, #6366f1)",
    },
    {
      value: "nutrition",
      label: "Nutrition Report",
      desc: "Calorie intake, macros breakdown, meal patterns & nutrient analysis",
      icon: Utensils,
      color: "#22d3ee",
      gradient: "linear-gradient(135deg, #22d3ee, #4ade80)",
    },
  ];

  const selectedType = reportTypes.find((r) => r.value === type);
  const today = new Date().toISOString().split("T")[0];

  const downloadReport = async (format) => {
    try {
      if (!startDate || !endDate) {
        alert("Please select start and end date first.");
        return;
      }

      setGenerating(format);

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API}/reports/${type}?startDate=${startDate}&endDate=${endDate}&format=${format}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );

      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${type}-report.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      setGenerating(null);
    } catch (error) {
      console.error("Download error:", error);
      alert("Report generation failed. Check backend.");
      setGenerating(null);
    }
  };

  const getDaysDiff = () => {
    if (!startDate || !endDate) return null;
    const diff = Math.ceil(
      (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24),
    );
    return diff > 0 ? diff : null;
  };

  return (
    <>
      {/* ── Background ── */}
      <div className="rp-cosmos" />
      <div className="rp-grid" />
      <div className="rp-orb rp-orb-1" />
      <div className="rp-orb rp-orb-2" />

      <div style={{ position: "relative", zIndex: 1, padding: "0 0 60px" }}>
        {/* ══ HEADER ══ */}
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 180 }}
          style={{ marginBottom: 36 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              className="pulse-ring"
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                background:
                  "linear-gradient(135deg, rgba(157,78,221,0.2), rgba(99,102,241,0.15))",
                border: "1px solid rgba(157,78,221,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 30px rgba(157,78,221,0.3)",
              }}
            >
              <div className="icon-spin">
                <FileText
                  size={26}
                  color="#9d4edd"
                  style={{ filter: "drop-shadow(0 0 8px #9d4edd)" }}
                />
              </div>
            </div>
            <div>
              <h1
                style={{
                  fontFamily: "var(--font-head)",
                  fontSize: 32,
                  fontWeight: 900,
                  background:
                    "linear-gradient(135deg, #fff 30%, #9d4edd 70%, #22d3ee)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  lineHeight: 1.1,
                }}
              >
                Reports
              </h1>
              <p
                style={{
                  color: "#4b5563",
                  fontSize: 12,
                  fontFamily: "var(--font-mono)",
                  marginTop: 2,
                }}
              >
                Export and analyze your fitness data
                <span className="cursor-blink" />
              </p>
            </div>
          </div>
        </motion.div>

        {/* ══ MINI STATS ══ */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: 12,
            marginBottom: 32,
          }}
        >
          <MiniStat
            label="Total Reports"
            value={12}
            color="#9d4edd"
            icon={FileText}
            delay={0}
          />
          <MiniStat
            label="PDF Exports"
            value={7}
            color="#f87171"
            icon={Download}
            delay={0.08}
          />
          <MiniStat
            label="CSV Exports"
            value={5}
            color="#4ade80"
            icon={FileSpreadsheet}
            delay={0.16}
          />
          <MiniStat
            label="This Month"
            value={3}
            color="#fbbf24"
            icon={Zap}
            delay={0.24}
          />
        </div>

        {/* ══ MAIN CARD ══ */}
        <TiltCard intensity={5}>
          <div
            style={{
              borderRadius: 24,
              background:
                "linear-gradient(145deg, rgba(10,10,22,0.95), rgba(16,8,36,0.95))",
              border: "1px solid rgba(157,78,221,0.2)",
              boxShadow:
                "0 40px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)",
              overflow: "hidden",
            }}
          >
            {/* Top gradient bar */}
            <div
              style={{
                height: 3,
                background:
                  "linear-gradient(90deg, #9d4edd, #6366f1, #22d3ee, #4ade80)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <motion.div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
                }}
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />
            </div>

            <div style={{ padding: "36px 32px" }}>
              {/* ── Step 01: Report Type ── */}
              <div style={{ marginBottom: 28 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      height: 1,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                  <p
                    style={{
                      fontSize: 10,
                      color: "#374151",
                      fontFamily: "var(--font-mono)",
                      textTransform: "uppercase",
                      letterSpacing: 2,
                    }}
                  >
                    01 — Select Report Type
                  </p>
                  <div
                    style={{
                      flex: 1,
                      height: 1,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 14,
                  }}
                >
                  {reportTypes.map((rt) => (
                    <ReportTypeCard
                      key={rt.value}
                      {...rt}
                      selected={type === rt.value}
                      onSelect={setType}
                    />
                  ))}
                </div>
              </div>

              {/* ── Step 02: Date Range ── */}
              <div style={{ marginBottom: 32 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      height: 1,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                  <p
                    style={{
                      fontSize: 10,
                      color: "#374151",
                      fontFamily: "var(--font-mono)",
                      textTransform: "uppercase",
                      letterSpacing: 2,
                    }}
                  >
                    02 — Choose Date Range
                  </p>
                  <div
                    style={{
                      flex: 1,
                      height: 1,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                </div>

                <div
                  style={{
                    borderRadius: 20,
                    padding: 20,
                    background: "rgba(255,255,255,0.02)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 14,
                    }}
                  >
                    {/* Start Date */}
                    <div>
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          marginBottom: 8,
                          fontSize: 10,
                          color: "#4b5563",
                          fontFamily: "var(--font-mono)",
                          textTransform: "uppercase",
                          letterSpacing: 1,
                        }}
                      >
                        <Calendar
                          size={12}
                          style={{ color: selectedType?.color }}
                        />
                        Start Date
                      </label>
                      <input
                        type="date"
                        className="rp-date-input"
                        value={startDate}
                        max={endDate || today}
                        onChange={(e) => setStartDate(e.target.value)}
                        onFocus={(e) => {
                          e.target.style.borderColor = `${selectedType?.color}60`;
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = "rgba(255,255,255,0.08)";
                        }}
                      />
                    </div>

                    {/* End Date */}
                    <div>
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          marginBottom: 8,
                          fontSize: 10,
                          color: "#4b5563",
                          fontFamily: "var(--font-mono)",
                          textTransform: "uppercase",
                          letterSpacing: 1,
                        }}
                      >
                        <Calendar
                          size={12}
                          style={{ color: selectedType?.color }}
                        />
                        End Date
                      </label>
                      <input
                        type="date"
                        className="rp-date-input"
                        value={endDate}
                        min={startDate}
                        max={today}
                        onChange={(e) => setEndDate(e.target.value)}
                        onFocus={(e) => {
                          e.target.style.borderColor = `${selectedType?.color}60`;
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = "rgba(255,255,255,0.08)";
                        }}
                      />
                    </div>
                  </div>

                  {/* Date range info pill */}
                  <AnimatePresence>
                    {getDaysDiff() && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: "auto", marginTop: 14 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        style={{
                          padding: "10px 14px",
                          borderRadius: 12,
                          background: `${selectedType?.color}10`,
                          border: `1px solid ${selectedType?.color}25`,
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Clock
                          size={13}
                          style={{ color: selectedType?.color }}
                        />
                        <span
                          style={{
                            fontSize: 12,
                            fontFamily: "var(--font-mono)",
                            color: selectedType?.color,
                          }}
                        >
                          {getDaysDiff()} day
                          {getDaysDiff() !== 1 ? "s" : ""} selected
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            color: "#4b5563",
                            marginLeft: "auto",
                          }}
                        >
                          {new Date(startDate).toLocaleDateString("en-US", {
                            day: "numeric",
                            month: "short",
                          })}{" "}
                          →{" "}
                          {new Date(endDate).toLocaleDateString("en-US", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* ── Step 03: Export Format ── */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      height: 1,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                  <p
                    style={{
                      fontSize: 10,
                      color: "#374151",
                      fontFamily: "var(--font-mono)",
                      textTransform: "uppercase",
                      letterSpacing: 2,
                    }}
                  >
                    03 — Export Format
                  </p>
                  <div
                    style={{
                      flex: 1,
                      height: 1,
                      background: "rgba(255,255,255,0.05)",
                    }}
                  />
                </div>

                <div style={{ display: "flex", gap: 12 }}>
                  {/* PDF */}
                  <motion.button
                    className="rp-btn"
                    style={{
                      flex: 1,
                      background: "linear-gradient(135deg, #ef4444, #dc2626)",
                      boxShadow:
                        "0 8px 28px rgba(239,68,68,0.35), inset 0 1px 0 rgba(255,255,255,0.15)",
                      opacity: generating === "csv" ? 0.5 : 1,
                      cursor: generating ? "not-allowed" : "pointer",
                    }}
                    onClick={() => !generating && downloadReport("pdf")}
                    whileHover={
                      !generating
                        ? { boxShadow: "0 16px 40px rgba(239,68,68,0.5)" }
                        : {}
                    }
                    whileTap={!generating ? { scale: 0.96 } : {}}
                  >
                    <div className="btn-shine" />
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: "rgba(255,255,255,0.15)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 1,
                        flexShrink: 0,
                      }}
                    >
                      {generating === "pdf" ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        >
                          <Download size={18} />
                        </motion.div>
                      ) : (
                        <FileText size={18} />
                      )}
                    </div>
                    <div
                      style={{
                        textAlign: "left",
                        position: "relative",
                        zIndex: 1,
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 700 }}>
                        {generating === "pdf"
                          ? "Generating..."
                          : "Download PDF"}
                      </div>
                      <div style={{ fontSize: 10, opacity: 0.7, marginTop: 1 }}>
                        Formatted document
                      </div>
                    </div>
                    {!generating && (
                      <motion.div
                        style={{
                          marginLeft: "auto",
                          position: "relative",
                          zIndex: 1,
                        }}
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <ChevronRight size={16} />
                      </motion.div>
                    )}
                  </motion.button>

                  {/* CSV */}
                  <motion.button
                    className="rp-btn"
                    style={{
                      flex: 1,
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      boxShadow:
                        "0 8px 28px rgba(16,185,129,0.35), inset 0 1px 0 rgba(255,255,255,0.15)",
                      opacity: generating === "pdf" ? 0.5 : 1,
                      cursor: generating ? "not-allowed" : "pointer",
                    }}
                    onClick={() => !generating && downloadReport("csv")}
                    whileHover={
                      !generating
                        ? { boxShadow: "0 16px 40px rgba(16,185,129,0.5)" }
                        : {}
                    }
                    whileTap={!generating ? { scale: 0.96 } : {}}
                  >
                    <div className="btn-shine" />
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: "rgba(255,255,255,0.15)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        position: "relative",
                        zIndex: 1,
                        flexShrink: 0,
                      }}
                    >
                      {generating === "csv" ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        >
                          <Download size={18} />
                        </motion.div>
                      ) : (
                        <FileSpreadsheet size={18} />
                      )}
                    </div>
                    <div
                      style={{
                        textAlign: "left",
                        position: "relative",
                        zIndex: 1,
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 700 }}>
                        {generating === "csv"
                          ? "Generating..."
                          : "Download CSV"}
                      </div>
                      <div style={{ fontSize: 10, opacity: 0.7, marginTop: 1 }}>
                        Spreadsheet data
                      </div>
                    </div>
                    {!generating && (
                      <motion.div
                        style={{
                          marginLeft: "auto",
                          position: "relative",
                          zIndex: 1,
                        }}
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <ChevronRight size={16} />
                      </motion.div>
                    )}
                  </motion.button>
                </div>

                {/* Progress bar while generating */}
                <AnimatePresence>
                  {generating && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      style={{ marginTop: 16 }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: 8,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            color: "#6b7280",
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          Preparing your report, please wait...
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            color: selectedType?.color,
                            fontFamily: "var(--font-mono)",
                          }}
                        >
                          {generating?.toUpperCase()}
                        </span>
                      </div>
                      <div className="progress-bar-track">
                        <motion.div
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 1.8, ease: "easeInOut" }}
                          style={{
                            height: "100%",
                            borderRadius: 2,
                            background:
                              generating === "pdf"
                                ? "linear-gradient(90deg, #ef4444, #f87171)"
                                : "linear-gradient(90deg, #10b981, #4ade80)",
                            boxShadow:
                              generating === "pdf"
                                ? "0 0 8px rgba(239,68,68,0.6)"
                                : "0 0 8px rgba(16,185,129,0.6)",
                          }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </TiltCard>

        {/* ══ RECENT REPORTS ══ */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, type: "spring" }}
          style={{ marginTop: 32 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <Clock size={14} style={{ color: "#4b5563" }} />
            <h2
              style={{
                fontFamily: "var(--font-head)",
                fontSize: 16,
                fontWeight: 800,
                color: "#374151",
              }}
            >
              Recent Reports
            </h2>
            <div
              style={{
                flex: 1,
                height: 1,
                background: "rgba(255,255,255,0.05)",
                marginLeft: 4,
              }}
            />
            <span
              style={{
                fontSize: 10,
                color: "#374151",
                fontFamily: "var(--font-mono)",
              }}
            >
              {recentReports.length} file{recentReports.length !== 1 ? "s" : ""}
            </span>
          </div>

          {recentReports.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FileText
                  size={36}
                  color="#9d4edd"
                  style={{ filter: "drop-shadow(0 0 10px #9d4edd)" }}
                />
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-head)",
                  fontSize: 20,
                  color: "#374151",
                  marginBottom: 8,
                }}
              >
                No reports generated yet
              </h3>
              <p
                style={{
                  color: "#1f2937",
                  fontSize: 12,
                  fontFamily: "var(--font-mono)",
                }}
              >
                Generate your first report above to get started! 📊
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <AnimatePresence>
                {recentReports.map((report, i) => {
                  const isProgress = report.type === "progress";
                  const isPDF = report.format === "PDF";
                  const color = isPDF ? "#f87171" : "#4ade80";
                  const typeColor = isProgress ? "#9d4edd" : "#22d3ee";

                  return (
                    <motion.div
                      key={report.id}
                      className="rp-history-row"
                      initial={{ opacity: 0, x: -30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 30, height: 0 }}
                      transition={{
                        delay: i * 0.06,
                        type: "spring",
                        stiffness: 200,
                      }}
                    >
                      {/* Left accent stripe */}
                      <div
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: 3,
                          background: `linear-gradient(180deg, ${typeColor}, transparent)`,
                          borderRadius: "16px 0 0 16px",
                          boxShadow: `2px 0 10px ${typeColor}40`,
                        }}
                      />

                      <div
                        style={{
                          padding: "14px 18px 14px 22px",
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        {/* File icon */}
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 11,
                            flexShrink: 0,
                            background: isPDF
                              ? "rgba(248,113,113,0.1)"
                              : "rgba(74,222,128,0.1)",
                            border: `1px solid ${color}25`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {isPDF ? (
                            <FileText
                              size={18}
                              style={{
                                color,
                                filter: `drop-shadow(0 0 4px ${color})`,
                              }}
                            />
                          ) : (
                            <FileSpreadsheet
                              size={18}
                              style={{
                                color,
                                filter: `drop-shadow(0 0 4px ${color})`,
                              }}
                            />
                          )}
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              marginBottom: 4,
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                fontFamily: "var(--font-head)",
                                fontSize: 14,
                                fontWeight: 800,
                                color: "#e2e8f0",
                              }}
                            >
                              {isProgress ? "Progress" : "Nutrition"} Report
                            </span>
                            <span
                              className="tag-pill"
                              style={{
                                background: `${color}15`,
                                color,
                                border: `1px solid ${color}28`,
                                fontSize: 10,
                              }}
                            >
                              {report.format}
                            </span>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 14,
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                fontSize: 11,
                                color: "#374151",
                                fontFamily: "var(--font-mono)",
                              }}
                            >
                              📅{" "}
                              {new Date(report.date).toLocaleDateString(
                                "en-US",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                color: "#374151",
                                fontFamily: "var(--font-mono)",
                              }}
                            >
                              💾 {report.size}
                            </span>
                          </div>
                        </div>

                        {/* Re-download button */}
                        <motion.button
                          onClick={() =>
                            downloadReport(report.format.toLowerCase())
                          }
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.07)",
                            color: "#6b7280",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                          whileHover={{
                            scale: 1.1,
                            color: typeColor,
                            background: `${typeColor}15`,
                            borderColor: `${typeColor}30`,
                          }}
                          whileTap={{ scale: 0.9 }}
                          title="Download again"
                        >
                          <Download size={15} />
                        </motion.button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default Reports;
