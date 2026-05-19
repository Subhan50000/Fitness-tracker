import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
} from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import {
  Plus,
  Trash2,
  TrendingUp,
  X,
  Scale,
  Activity,
  Zap,
  Target,
  ChevronDown,
} from "lucide-react";

const API = "http://localhost:5000/api";

/* ─── Inject global CSS once ─── */
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=Space+Mono:wght@400;700&display=swap');

  :root {
    --c-bg:       #060610;
    --c-surface:  #0d0d1f;
    --c-card:     #111124;
    --c-border:   rgba(255,255,255,0.06);
    --c-purple:   #9d4edd;
    --c-indigo:   #6366f1;
    --c-cyan:     #22d3ee;
    --c-green:    #4ade80;
    --c-amber:    #fbbf24;
    --c-pink:     #f472b6;
    --c-red:      #f87171;
    --glow-p:     rgba(157,78,221,0.45);
    --glow-i:     rgba(99,102,241,0.35);
    --font-head:   sans-serif;
    --font-mono:  'Space Mono', monospace;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  body { background: var(--c-bg); color: #e2e8f0; font-family: var(--font-mono); }

  /* ── Scrollbar ── */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--c-purple); border-radius: 2px; }

  /* ── Cosmic background ── */
  .pt-cosmos {
    position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden;
  }
  .pt-cosmos::before {
    content: '';
    position: absolute; inset: 0;
    background:
      radial-gradient(ellipse 80% 50% at 20% 10%, rgba(99,102,241,0.12) 0%, transparent 60%),
      radial-gradient(ellipse 60% 40% at 80% 80%, rgba(157,78,221,0.10) 0%, transparent 55%),
      radial-gradient(ellipse 40% 60% at 50% 50%, rgba(34,211,238,0.04) 0%, transparent 70%);
    animation: cosmosPulse 8s ease-in-out infinite alternate;
  }
  .pt-cosmos::after {
    content: '';
    position: absolute; inset: 0;
    background-image:
      radial-gradient(1px 1px at 15% 25%, rgba(255,255,255,0.6) 0%, transparent 100%),
      radial-gradient(1px 1px at 75% 15%, rgba(255,255,255,0.4) 0%, transparent 100%),
      radial-gradient(1px 1px at 40% 70%, rgba(255,255,255,0.5) 0%, transparent 100%),
      radial-gradient(1px 1px at 85% 55%, rgba(255,255,255,0.3) 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 30% 85%, rgba(157,78,221,0.8) 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 60% 40%, rgba(99,102,241,0.7) 0%, transparent 100%),
      radial-gradient(1px 1px at 90% 90%, rgba(34,211,238,0.6) 0%, transparent 100%);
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

  /* ── Grid overlay ── */
  .pt-grid {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    background-image:
      linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px);
    background-size: 60px 60px;
    mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 40%, transparent 100%);
  }

  /* ── Floating orb ── */
  .pt-orb {
    position: fixed; border-radius: 50%; pointer-events: none; z-index: 0;
    filter: blur(80px);
  }
  .pt-orb-1 {
    width: 500px; height: 500px; top: -200px; left: -150px;
    background: radial-gradient(circle, rgba(157,78,221,0.15), transparent 70%);
    animation: orbDrift1 12s ease-in-out infinite alternate;
  }
  .pt-orb-2 {
    width: 400px; height: 400px; bottom: -100px; right: -100px;
    background: radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%);
    animation: orbDrift2 10s ease-in-out infinite alternate;
  }
  @keyframes orbDrift1 {
    0%   { transform: translate(0,0) scale(1); }
    100% { transform: translate(80px, 60px) scale(1.1); }
  }
  @keyframes orbDrift2 {
    0%   { transform: translate(0,0) scale(1); }
    100% { transform: translate(-60px,-40px) scale(1.08); }
  }

  /* ── Holographic card ── */
  .holo-card {
    position: relative;
    transform-style: preserve-3d;
    transition: transform 0.1s ease-out;
    border-radius: 20px;
  }
  .holo-card::before {
    content: '';
    position: absolute; inset: 0; border-radius: 20px; z-index: 1;
    background: linear-gradient(
      135deg,
      rgba(255,255,255,0.04) 0%,
      transparent 50%,
      rgba(255,255,255,0.02) 100%
    );
    pointer-events: none;
  }
  .holo-card::after {
    content: '';
    position: absolute; inset: -1px; border-radius: 21px; z-index: -1;
    background: linear-gradient(135deg, rgba(157,78,221,0.4), rgba(99,102,241,0.2), transparent, rgba(34,211,238,0.1));
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .holo-card:hover::after { opacity: 1; }

  /* ── Neon text ── */
  .neon-purple {
    color: var(--c-purple);
    text-shadow: 0 0 20px rgba(157,78,221,0.7), 0 0 40px rgba(157,78,221,0.3);
  }
  .neon-cyan {
    color: var(--c-cyan);
    text-shadow: 0 0 20px rgba(34,211,238,0.7), 0 0 40px rgba(34,211,238,0.3);
  }

  /* ── Scan line animation ── */
  .scan-line {
    position: absolute; inset: 0; border-radius: inherit; pointer-events: none; overflow: hidden;
  }
  .scan-line::after {
    content: '';
    position: absolute; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, transparent, rgba(157,78,221,0.6), rgba(99,102,241,0.8), rgba(34,211,238,0.6), transparent);
    animation: scanMove 3s linear infinite;
    opacity: 0;
  }
  .holo-card:hover .scan-line::after { opacity: 1; }
  @keyframes scanMove {
    0%   { top: -2px; }
    100% { top: 100%; }
  }

  /* ── Pulse ring ── */
  .pulse-ring {
    position: relative;
    display: inline-flex; align-items: center; justify-content: center;
  }
  .pulse-ring::before, .pulse-ring::after {
    content: '';
    position: absolute;
    border-radius: 50%;
    border: 1px solid var(--c-purple);
    animation: pulseOut 2s ease-out infinite;
    opacity: 0;
  }
  .pulse-ring::after { animation-delay: 1s; }
  @keyframes pulseOut {
    0%   { transform: scale(0.8); opacity: 0.8; }
    100% { transform: scale(2.2); opacity: 0; }
  }

  /* ── Number flip ── */
  @keyframes numFlip {
    0%   { transform: translateY(10px) rotateX(-90deg); opacity: 0; }
    100% { transform: translateY(0) rotateX(0deg); opacity: 1; }
  }
  .num-flip { animation: numFlip 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards; }

  /* ── Stat card ── */
  .stat-card {
    position: relative; overflow: hidden;
    border-radius: 16px; padding: 14px 10px; text-align: center;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    transform-style: preserve-3d;
  }
  .stat-card:hover {
    transform: translateY(-4px) rotateX(5deg);
  }
  .stat-card .sc-glow {
    position: absolute; inset: 0; opacity: 0; border-radius: 16px;
    transition: opacity 0.3s ease;
    pointer-events: none;
  }
  .stat-card:hover .sc-glow { opacity: 1; }
  .stat-card .sc-shimmer {
    position: absolute; inset: 0;
    background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.06) 50%, transparent 60%);
    transform: translateX(-100%);
    transition: none;
  }
  .stat-card:hover .sc-shimmer {
    transform: translateX(100%);
    transition: transform 0.5s ease;
  }

  /* ── Ring SVG glow ── */
  .ring-glow {
    filter: drop-shadow(0 0 8px currentColor);
  }

  /* ── Form input ── */
  .pt-input {
    width: 100%; border-radius: 12px;
    padding: 10px 14px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    color: #e2e8f0; font-size: 13px;
    font-family: var(--font-mono);
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
    -moz-appearance: textfield;
  }
  .pt-input::-webkit-outer-spin-button,
  .pt-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  .pt-input:focus {
    background: rgba(157,78,221,0.06);
    box-shadow: 0 0 0 2px rgba(157,78,221,0.25), 0 0 20px rgba(157,78,221,0.1);
  }

  /* ── Range slider ── */
  .pt-slider {
    -webkit-appearance: none;
    width: 100%; height: 4px; border-radius: 2px; outline: none; cursor: pointer;
  }
  .pt-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 20px; height: 20px; border-radius: 50%;
    background: linear-gradient(135deg, var(--c-purple), var(--c-indigo));
    box-shadow: 0 0 0 4px rgba(157,78,221,0.2), 0 0 16px rgba(157,78,221,0.5);
    transition: transform 0.15s ease, box-shadow 0.15s ease;
    cursor: pointer;
  }
  .pt-slider::-webkit-slider-thumb:hover {
    transform: scale(1.2);
    box-shadow: 0 0 0 6px rgba(157,78,221,0.25), 0 0 24px rgba(157,78,221,0.7);
  }

  /* ── Mood button ── */
  .mood-btn {
    flex: 1; min-width: 64px; padding: 12px 6px;
    border-radius: 14px; font-size: 12px; font-weight: 700;
    font-family: var(--font-mono);
    cursor: pointer; border: 1px solid rgba(255,255,255,0.07);
    background: rgba(255,255,255,0.03); color: #6b7280;
    transition: all 0.2s ease;
    position: relative; overflow: hidden;
  }
  .mood-btn:hover { transform: translateY(-2px); }
  .mood-btn.active {
    box-shadow: 0 4px 20px var(--mb-color, rgba(157,78,221,0.3)),
                0 0 0 1px var(--mb-color, rgba(157,78,221,0.4));
  }
  .mood-btn::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(255,255,255,0.05) 0%, transparent 100%);
    pointer-events: none;
  }

  /* ── Record row ── */
  .record-row {
    position: relative; overflow: hidden; border-radius: 18px;
    border: 1px solid rgba(255,255,255,0.06);
    background: linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01));
    transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
  }
  .record-row:hover {
    border-color: rgba(157,78,221,0.25);
    box-shadow: 0 8px 32px rgba(157,78,221,0.08);
    transform: translateX(4px);
  }

  /* ── Icon button ── */
  .icon-btn {
    display: flex; align-items: center; justify-content: center;
    width: 34px; height: 34px; border-radius: 10px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    color: #6b7280; cursor: pointer;
    transition: all 0.2s ease;
  }
  .icon-btn:hover { transform: scale(1.1); }
  .icon-btn.del:hover { color: var(--c-red); background: rgba(248,113,113,0.1); border-color: rgba(248,113,113,0.2); }
  .icon-btn.exp:hover { color: var(--c-purple); background: rgba(157,78,221,0.1); border-color: rgba(157,78,221,0.2); }

  /* ── Main button ── */
  .pt-btn-primary {
    position: relative; overflow: hidden;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 14px 28px; border-radius: 16px;
    font-family: var(--font-mono); font-weight: 700; font-size: 14px; color: #fff;
    border: none; cursor: pointer;
    background: linear-gradient(135deg, #9d4edd, #6366f1);
    box-shadow: 0 8px 32px rgba(157,78,221,0.4);
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .pt-btn-primary:hover {
    transform: translateY(-2px) scale(1.02);
    box-shadow: 0 14px 40px rgba(157,78,221,0.55);
  }
  .pt-btn-primary:active { transform: scale(0.97); }
  .pt-btn-primary .btn-shine {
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

  /* ── Section form wrapper ── */
  .form-section {
    border-radius: 16px; padding: 18px;
    position: relative; overflow: hidden;
  }
  .form-section::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent, var(--fs-color, rgba(157,78,221,0.4)), transparent);
  }

  /* ── Hero card ── */
  .hero-card {
    position: relative; overflow: hidden;
    border-radius: 28px; padding: 32px;
    background: linear-gradient(135deg, rgba(157,78,221,0.12), rgba(99,102,241,0.08), rgba(0,0,0,0.4));
    border: 1px solid rgba(157,78,221,0.22);
    box-shadow: 0 32px 64px rgba(157,78,221,0.12), inset 0 1px 0 rgba(255,255,255,0.07);
    transform-style: preserve-3d;
  }
  .hero-card .hc-orb1 {
    position: absolute; width: 300px; height: 300px;
    top: -100px; right: -60px; border-radius: 50%;
    background: radial-gradient(circle, rgba(157,78,221,0.18), transparent 70%);
    filter: blur(40px); pointer-events: none;
    animation: orbPulse 4s ease-in-out infinite alternate;
  }
  .hero-card .hc-orb2 {
    position: absolute; width: 200px; height: 200px;
    bottom: -60px; left: -40px; border-radius: 50%;
    background: radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%);
    filter: blur(30px); pointer-events: none;
    animation: orbPulse 6s ease-in-out infinite alternate-reverse;
  }
  @keyframes orbPulse {
    0%   { transform: scale(1); opacity: 0.6; }
    100% { transform: scale(1.2); opacity: 1; }
  }

  /* ── Empty state ── */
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

  /* ── Modal ── */
  .pt-modal-bg {
    position: fixed; inset: 0; z-index: 50;
    display: flex; align-items: center; justify-content: center; padding: 16px;
    background: rgba(0,0,0,0.88);
    backdrop-filter: blur(24px);
  }
  .pt-modal {
    position: relative; width: 100%; max-width: 680px;
    max-height: 90vh; overflow-y: auto; border-radius: 28px;
    background: linear-gradient(145deg, rgba(10,10,22,0.98), rgba(16,8,36,0.98));
    border: 1px solid rgba(157,78,221,0.28);
    box-shadow: 0 48px 96px rgba(0,0,0,0.7), 0 0 0 1px rgba(157,78,221,0.08), inset 0 1px 0 rgba(255,255,255,0.05);
  }
  .pt-modal-bar {
    height: 3px; border-radius: 28px 28px 0 0;
    background: linear-gradient(90deg, #9d4edd, #6366f1, #22d3ee);
    position: relative; overflow: hidden;
  }
  .pt-modal-bar::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
    animation: barShine 2s linear infinite;
  }
  @keyframes barShine {
    0%   { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }

  /* ── Tag pill ── */
  .tag-pill {
    display: inline-flex; align-items: center;
    padding: 4px 12px; border-radius: 20px;
    font-size: 11px; font-weight: 700; font-family: var(--font-mono);
  }

  /* ── Expanded section ── */
  .expand-section { overflow: hidden; }

  /* ── Rotating icon ── */
  @keyframes rotateY360 {
    0%   { transform: rotateY(0deg); }
    100% { transform: rotateY(360deg); }
  }
  .icon-spin { animation: rotateY360 4s linear infinite; }

  /* ── Typing cursor ── */
  .cursor-blink {
    display: inline-block; width: 2px; height: 1em;
    background: var(--c-purple); margin-left: 2px; vertical-align: text-bottom;
    animation: cursorBlink 1s step-end infinite;
  }
  @keyframes cursorBlink {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0; }
  }

  /* ── Performance row ── */
  .perf-rings {
    display: flex; flex-wrap: wrap; gap: 24px; justify-content: space-around;
  }
  .ring-wrap { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .ring-wrap span { font-size: 11px; color: #4b5563; font-family: var(--font-mono); }
`;

const moods = [
  { value: "excellent", label: "😁 Excellent", color: "#4ade80" },
  { value: "good",      label: "😊 Good",      color: "#60a5fa" },
  { value: "neutral",   label: "😐 Neutral",   color: "#fbbf24" },
  { value: "tired",     label: "😴 Tired",     color: "#c084fc" },
  { value: "poor",      label: "😞 Poor",      color: "#f87171" },
];

/* ── Inject styles once ── */
let stylesInjected = false;
function injectStyles() {
  if (stylesInjected) return;
  stylesInjected = true;
  const el = document.createElement("style");
  el.textContent = GLOBAL_STYLES;
  document.head.appendChild(el);
}

/* ─────────────────────────────────────────
   3D Tilt Card with holographic effect
───────────────────────────────────────── */
const TiltCard = ({ children, className = "", intensity = 12 }) => {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [intensity, -intensity]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-intensity, intensity]), { stiffness: 300, damping: 30 });
  const glareX = useTransform(x, [-0.5, 0.5], ["0%", "100%"]);
  const glareY = useTransform(y, [-0.5, 0.5], ["0%", "100%"]);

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
      onMouseLeave={() => { x.set(0); y.set(0); }}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1000 }}
      className={`holo-card ${className}`}
    >
      <div className="scan-line" />
      {children}
      {/* Dynamic glare */}
      <motion.div
        style={{
          position: "absolute", inset: 0, borderRadius: "inherit",
          pointerEvents: "none", zIndex: 2,
          background: useTransform(
            [glareX, glareY],
            ([gx, gy]) =>
              `radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.08) 0%, transparent 50%)`
          ),
        }}
      />
    </motion.div>
  );
};

/* ─────────────────────────────────────────
   Animated Counter
───────────────────────────────────────── */
const AnimatedNumber = ({ value, suffix = "" }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value || isNaN(value)) return;
    let start = 0;
    const end = parseFloat(value);
    const duration = 1000;
    const step = (end / duration) * 16;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(timer); }
      else setDisplay(parseFloat(start.toFixed(1)));
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  if (!value) return <span style={{ color: "#374151" }}>—</span>;
  return <span className="num-flip">{display}{suffix}</span>;
};

/* ─────────────────────────────────────────
   3D Circular Ring
───────────────────────────────────────── */
const Ring = ({ value, max, color, size = 84, label, suffix = "" }) => {
  const r = (size - 14) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min((value || 0) / max, 1);
  return (
    <div className="ring-wrap">
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <defs>
            <filter id={`glow-${label}`}>
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          {/* Track */}
          <circle cx={size/2} cy={size/2} r={r}
            stroke="rgba(255,255,255,0.05)" strokeWidth={9} fill="none"
          />
          {/* Glow track */}
          <motion.circle
            cx={size/2} cy={size/2} r={r}
            stroke={color} strokeWidth={9} fill="none"
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - pct) }}
            transition={{ duration: 1.4, ease: "easeOut", delay: 0.2 }}
            style={{ filter: `drop-shadow(0 0 8px ${color}) drop-shadow(0 0 20px ${color}60)` }}
          />
        </svg>
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        }}>
          <span style={{ color: "#fff", fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700 }}>
            {value ? `${value}${suffix}` : "—"}
          </span>
        </div>
      </div>
      <span style={{ fontSize: 10, color: "#4b5563", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
    </div>
  );
};

/* ─────────────────────────────────────────
   3D Stat Pill
───────────────────────────────────────── */
const StatPill = ({ label, value, color, icon: Icon, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 24, rotateX: -30 }}
    animate={{ opacity: 1, y: 0, rotateX: 0 }}
    transition={{ delay, type: "spring", stiffness: 180, damping: 18 }}
    className="stat-card"
    style={{ "--sc-color": color }}
  >
    <div className="sc-glow"
      style={{ background: `radial-gradient(circle at center, ${color}20, transparent 70%)` }}
    />
    <div className="sc-shimmer" />
    {Icon && (
      <Icon size={16} style={{ color, marginBottom: 6, filter: `drop-shadow(0 0 6px ${color})` }} />
    )}
    <p style={{
      fontSize: 18, fontWeight: 900, color,
      fontFamily: "var(--font-head)",
      textShadow: `0 0 20px ${color}80, 0 0 40px ${color}30`,
      marginBottom: 4,
    }}>
      <AnimatedNumber value={parseFloat(value)} />
      {value?.toString().includes("%") ? "%" : value?.toString().includes("/") ? "/10" : ""}
    </p>
    <p style={{ fontSize: 10, color: "#4b5563", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: 1 }}>
      {label}
    </p>
  </motion.div>
);

/* ─────────────────────────────────────────
   Form Section
───────────────────────────────────────── */
const FormSection = ({ title, color, icon, children }) => (
  <motion.div
    className="form-section"
    style={{
      background: `${color}08`,
      border: `1px solid ${color}1a`,
      "--fs-color": color,
    }}
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <h3 style={{
      color, fontSize: 12, fontWeight: 700, fontFamily: "var(--font-mono)",
      textTransform: "uppercase", letterSpacing: 2, marginBottom: 14,
      display: "flex", alignItems: "center", gap: 8,
    }}>
      <span style={{ fontSize: 16 }}>{icon}</span> {title}
    </h3>
    {children}
  </motion.div>
);

/* ─────────────────────────────────────────
   Form Input
───────────────────────────────────────── */
const FormInput = ({ label, value, onChange, color }) => (
  <div>
    <label style={{
      display: "block", marginBottom: 6, fontSize: 10,
      color: "#4b5563", fontFamily: "var(--font-mono)",
      textTransform: "uppercase", letterSpacing: 1, textTransform: "capitalize",
    }}>
      {label}
    </label>
    <input
      type="number" step="0.1" value={value}
      onChange={(e) => onChange(e.target.value)}
      className="pt-input"
      onFocus={(e) => { e.target.style.borderColor = `${color}60`; }}
      onBlur={(e)  => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; }}
    />
  </div>
);

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
const ProgressTracker = () => {
  useEffect(() => { injectStyles(); }, []);

  const [records,    setRecords]    = useState([]);
  const [showForm,   setShowForm]   = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [formData,   setFormData]   = useState(defaultForm());

  function defaultForm() {
    return {
      weight: "", bodyFat: "", muscleMass: "",
      measurements: { chest: "", waist: "", hips: "", arms: "", thighs: "" },
      performanceMetrics: { runTime: "", runDistance: "", maxBenchPress: "", maxSquat: "", maxDeadlift: "" },
      mood: "good", energyLevel: 7, notes: "",
    };
  }

  useEffect(() => { fetchRecords(); }, []);

  const fetchRecords = async () => {
    try {
      const { data } = await axios.get(`${API}/progress`);
      setRecords(data);
    } catch { toast.error("Records Not Loaded"); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/progress`, formData);
      toast.success("Progress recorded! 📈");
      setShowForm(false); fetchRecords(); setFormData(defaultForm());
    } catch { toast.error("Something Went Wrong !"); }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/progress/${id}`);
      toast.success("Record deleted ");
      fetchRecords();
    } catch { toast.error("Not Deleted"); }
  };

  const latest   = records[0];
  const moodData = moods.find((m) => m.value === latest?.mood);

  return (
    <>
      {/* ── Background layers ── */}
      <div className="pt-cosmos" />
      <div className="pt-grid"  />
      <div className="pt-orb pt-orb-1" />
      <div className="pt-orb pt-orb-2" />

      <div style={{ position: "relative", zIndex: 1, padding: "0 0 60px" }}>

        {/* ══ HEADER ══ */}
        <motion.div
          style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between", marginBottom: 36 }}
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 180 }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
              {/* 3D rotating icon */}
              <div
                className="pulse-ring"
                style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: "linear-gradient(135deg, rgba(157,78,221,0.2), rgba(99,102,241,0.15))",
                  border: "1px solid rgba(157,78,221,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 0 30px rgba(157,78,221,0.3)",
                }}
              >
                <div className="icon-spin">
                  <TrendingUp size={26} color="#9d4edd" style={{ filter: "drop-shadow(0 0 8px #9d4edd)" }} />
                </div>
              </div>
              <div>
                <h1 style={{
                  fontFamily: "var(--font-head)", fontSize: 32, fontWeight: 900,
                  background: "linear-gradient(135deg, #fff 30%, #9d4edd 70%, #22d3ee)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  lineHeight: 1.1,
                }}>
                  Progress Tracker
                </h1>
                <p style={{ color: "#4b5563", fontSize: 12, fontFamily: "var(--font-mono)", marginTop: 2 }}>
                 Track Your Fitness Journey
                  <span className="cursor-blink" />
                </p>
              </div>
            </div>
          </div>

          <button className="pt-btn-primary" onClick={() => setShowForm(true)}>
            <div className="btn-shine" />
            <motion.span animate={{ rotate: [0, 90, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              <Plus size={18} />
            </motion.span>
            Add Progress
          </button>
        </motion.div>

        {/* ══ HERO CARD ══ */}
        <AnimatePresence>
          {latest && (
            <motion.div
              key="hero"
              initial={{ opacity: 0, y: 40, rotateX: -10 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 150 }}
              style={{ marginBottom: 32, perspective: 1200 }}
            >
              <TiltCard intensity={6}>
                <div className="hero-card">
                  <div className="hc-orb1" /><div className="hc-orb2" />
                  <div style={{ position: "relative", zIndex: 1 }}>

                    {/* Top row */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          padding: "8px 10px", borderRadius: 12,
                          background: "rgba(157,78,221,0.15)", border: "1px solid rgba(157,78,221,0.25)",
                        }}>
                          <Scale size={20} color="#9d4edd" style={{ filter: "drop-shadow(0 0 6px #9d4edd)" }} />
                        </div>
                        <div>
                          <h2 style={{ fontFamily: "var(--font-head)", fontSize: 20, fontWeight: 800, color: "#fff" }}>
                            Latest Snapshot
                          </h2>
                          <p style={{ color: "#4b5563", fontSize: 11, fontFamily: "var(--font-mono)" }}>
                            {new Date(latest.date).toLocaleDateString("en-PK", {
                              weekday: "long", day: "numeric", month: "long",
                            })}
                          </p>
                        </div>
                      </div>
                      {/* Mood badge */}
                      <div
                        className="tag-pill"
                        style={{
                          background: `${moodData?.color}18`,
                          border: `1px solid ${moodData?.color}35`,
                          color: moodData?.color,
                          boxShadow: `0 0 12px ${moodData?.color}20`,
                        }}
                      >
                        {moodData?.label}
                      </div>
                    </div>

                    {/* Stat pills */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
                      <StatPill label="Weight"      value={latest.weight}                        color="#4ade80" icon={Scale}    delay={0}   />
                      <StatPill label="Body Fat"    value={latest.bodyFat ? `${latest.bodyFat}%` : null} color="#fbbf24" icon={Target}   delay={0.08} />
                      <StatPill label="Muscle"      value={latest.muscleMass}                    color="#60a5fa" icon={Activity} delay={0.16} />
                      <StatPill label="Energy"      value={latest.energyLevel}                   color="#c084fc" icon={Zap}      delay={0.24} />
                    </div>

                    {/* Performance rings */}
                    {latest.performanceMetrics && (
                      <div style={{ paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
                        <p style={{
                          color: "#374151", fontSize: 10, fontFamily: "var(--font-mono)",
                          textTransform: "uppercase", letterSpacing: 2, marginBottom: 16,
                        }}>
                          ⚡ Performance
                        </p>
                        <div className="perf-rings">
                          <Ring value={latest.performanceMetrics.maxBenchPress} max={200} color="#4ade80" label="Bench"   suffix="kg" />
                          <Ring value={latest.performanceMetrics.maxSquat}      max={300} color="#60a5fa" label="Squat"   suffix="kg" />
                          <Ring value={latest.performanceMetrics.maxDeadlift}   max={350} color="#fbbf24" label="Deadlift" suffix="kg" />
                          <Ring value={latest.performanceMetrics.runDistance}   max={42}  color="#c084fc" label="Run"     suffix="km" />
                          <Ring value={latest.energyLevel}                      max={10}  color="#f472b6" label="Energy"              />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ══ FORM MODAL ══ */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              className="pt-modal-bg"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {/* Backdrop orb */}
              <motion.div
                style={{
                  position: "absolute", width: 600, height: 600, borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(157,78,221,0.12), transparent 70%)",
                  filter: "blur(60px)", pointerEvents: "none",
                }}
                animate={{ x: [0, 80, 0], y: [0, -40, 0] }}
                transition={{ duration: 8, repeat: Infinity }}
              />

              <motion.div
                className="pt-modal"
                initial={{ scale: 0.75, opacity: 0, rotateX: -20 }}
                animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                exit={{ scale: 0.75, opacity: 0, rotateX: 20 }}
                transition={{ type: "spring", stiffness: 220, damping: 22 }}
              >
                <div className="pt-modal-bar" />
                <div style={{ padding: "28px 32px" }}>

                  {/* Modal header */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
                    <div>
                      <h2 style={{
                        fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 900, color: "#fff",
                        background: "linear-gradient(135deg, #fff, #c084fc)",
                        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                      }}>
                        Record Progress
                      </h2>
                      <p style={{ color: "#4b5563", fontSize: 12, fontFamily: "var(--font-mono)", marginTop: 4 }}>
                       Log Your Today's Performance 
                      </p>
                    </div>
                    <motion.button
                      className="icon-btn"
                      onClick={() => { setShowForm(false); setFormData(defaultForm()); }}
                      whileHover={{ scale: 1.1, rotate: 90 }}
                      whileTap={{ scale: 0.9 }}
                      style={{ width: 38, height: 38 }}
                    >
                      <X size={18} />
                    </motion.button>
                  </div>

                  <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

                    {/* Body Stats */}
                    <FormSection title="Body Stats" color="#4ade80" icon="⚖️">
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                        {[{ label: "Weight (kg)", key: "weight" }, { label: "Body Fat (%)", key: "bodyFat" }, { label: "Muscle (kg)", key: "muscleMass" }]
                          .map((f) => (
                            <FormInput key={f.key} label={f.label} color="#4ade80"
                              value={formData[f.key]}
                              onChange={(v) => setFormData({ ...formData, [f.key]: v })}
                            />
                          ))}
                      </div>
                    </FormSection>

                    {/* Measurements */}
                    <FormSection title="Measurements (cm)" color="#60a5fa" icon="📏">
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 10 }}>
                        {["chest","waist","hips","arms","thighs"].map((m) => (
                          <FormInput key={m} label={m} color="#60a5fa"
                            value={formData.measurements[m]}
                            onChange={(v) => setFormData({ ...formData, measurements: { ...formData.measurements, [m]: v } })}
                          />
                        ))}
                      </div>
                    </FormSection>

                    {/* Performance */}
                    <FormSection title="Performance" color="#fbbf24" icon="🏋️">
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                        {[
                          { label: "Run Time (s)", key: "runTime" },
                          { label: "Run Dist (km)", key: "runDistance" },
                          { label: "Bench (kg)", key: "maxBenchPress" },
                          { label: "Squat (kg)", key: "maxSquat" },
                          { label: "Deadlift (kg)", key: "maxDeadlift" },
                        ].map((f) => (
                          <FormInput key={f.key} label={f.label} color="#fbbf24"
                            value={formData.performanceMetrics[f.key]}
                            onChange={(v) => setFormData({ ...formData, performanceMetrics: { ...formData.performanceMetrics, [f.key]: v } })}
                          />
                        ))}
                      </div>
                    </FormSection>

                    {/* Mood & Energy */}
                    <FormSection title="Mood & Energy" color="#c084fc" icon="⚡">
                      <div style={{ marginBottom: 20, display: "flex", gap: 8, flexWrap: "wrap" }}>
                        {moods.map((mood) => (
                          <button
                            key={mood.value} type="button"
                            className={`mood-btn ${formData.mood === mood.value ? "active" : ""}`}
                            style={formData.mood === mood.value ? {
                              "--mb-color": mood.color,
                              background: `${mood.color}18`, color: mood.color,
                              border: `1px solid ${mood.color}40`,
                            } : {}}
                            onClick={() => setFormData({ ...formData, mood: mood.value })}
                          >
                            {mood.label.split(" ")[0]}<br />
                            <span style={{ fontSize: 10, opacity: 0.75 }}>{mood.label.split(" ")[1]}</span>
                          </button>
                        ))}
                      </div>

                      {/* Energy slider */}
                      <div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                          <label style={{ fontSize: 11, color: "#4b5563", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: 1 }}>
                            Energy Level
                          </label>
                          <div style={{
                            padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700,
                            fontFamily: "var(--font-mono)",
                            background: "rgba(192,132,252,0.15)", color: "#c084fc",
                            border: "1px solid rgba(192,132,252,0.25)",
                            boxShadow: "0 0 12px rgba(192,132,252,0.2)",
                          }}>
                            {formData.energyLevel} / 10
                          </div>
                        </div>
                        <input
                          type="range" min="1" max="10" step="1"
                          value={formData.energyLevel}
                          onChange={(e) => setFormData({ ...formData, energyLevel: e.target.value })}
                          className="pt-slider"
                          style={{
                            background: `linear-gradient(90deg, #c084fc ${(formData.energyLevel - 1) * 11.1}%, rgba(255,255,255,0.08) ${(formData.energyLevel - 1) * 11.1}%)`,
                          }}
                        />
                        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                          {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                            <span key={n} style={{
                              fontSize: 10, fontFamily: "var(--font-mono)",
                              color: n <= formData.energyLevel ? "#c084fc" : "#1f2937",
                              textShadow: n <= formData.energyLevel ? "0 0 6px rgba(192,132,252,0.7)" : "none",
                            }}>|</span>
                          ))}
                        </div>
                      </div>
                    </FormSection>

                    {/* Notes */}
                    <div>
                      <label style={{
                        display: "block", marginBottom: 8, fontSize: 11, color: "#4b5563",
                        fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: 1,
                      }}>
                        📝 Notes
                      </label>
                      <textarea
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        rows={3}
                        placeholder="How Was Your Workout Today ... Any Observations ?"
                        className="pt-input"
                        style={{ resize: "none", lineHeight: 1.6 }}
                        onFocus={(e) => { e.target.style.borderColor = "rgba(157,78,221,0.5)"; }}
                        onBlur={(e)  => { e.target.style.borderColor = "rgba(255,255,255,0.08)"; }}
                      />
                    </div>

                    {/* Action buttons */}
                    <div style={{ display: "flex", gap: 12, paddingTop: 4 }}>
                      <motion.button
                        type="button"
                        onClick={() => { setShowForm(false); setFormData(defaultForm()); }}
                        style={{
                          flex: 1, padding: "14px", borderRadius: 16,
                          fontFamily: "var(--font-mono)", fontWeight: 700, fontSize: 13,
                          color: "#6b7280", cursor: "pointer",
                          background: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.08)",
                        }}
                        whileHover={{ scale: 1.02, background: "rgba(255,255,255,0.07)" }}
                        whileTap={{ scale: 0.97 }}
                      >
                        Cancel
                      </motion.button>
                      <motion.button
                        type="submit"
                        className="pt-btn-primary"
                        style={{ flex: 2 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                      >
                        <div className="btn-shine" />
                        <span style={{ position: "relative", zIndex: 1 }}>💾 Save Progress</span>
                      </motion.button>
                    </div>

                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ══ RECORDS LIST ══ */}
        {records.length === 0 ? (
          <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="empty-icon">
              <TrendingUp size={36} color="#9d4edd" style={{ filter: "drop-shadow(0 0 10px #9d4edd)" }} />
            </div>
            <h3 style={{ fontFamily: "var(--font-head)", fontSize: 22, color: "#374151", marginBottom: 8 }}>
              Koi record nahi mila
            </h3>
            <p style={{ color: "#1f2937", fontSize: 13, fontFamily: "var(--font-mono)" }}>
              Pehla progress record karo aur apna journey start karo! 🚀
            </p>
          </motion.div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {records.map((record, i) => {
              const rm = moods.find((m) => m.value === record.mood);
              const isExpanded = expandedId === record._id;

              return (
                <motion.div
                  key={record._id}
                  className="record-row"
                  initial={{ opacity: 0, x: -40, rotateY: -8 }}
                  animate={{ opacity: 1, x: 0, rotateY: 0 }}
                  transition={{ delay: i * 0.055, type: "spring", stiffness: 200 }}
                  style={isExpanded ? {
                    borderColor: "rgba(157,78,221,0.28)",
                    boxShadow: "0 20px 48px rgba(157,78,221,0.1), inset 0 1px 0 rgba(255,255,255,0.04)",
                  } : {}}
                >
                  {/* Left accent stripe */}
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: 3,
                    background: `linear-gradient(180deg, ${rm?.color || "#9d4edd"}, transparent)`,
                    borderRadius: "18px 0 0 18px",
                    boxShadow: `2px 0 12px ${rm?.color || "#9d4edd"}40`,
                  }} />

                  <div style={{ padding: "18px 20px 18px 24px" }}>
                    {/* Top row */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                      <div>
                        <h3 style={{ fontFamily: "var(--font-head)", fontSize: 15, fontWeight: 800, color: "#e2e8f0", marginBottom: 4 }}>
                          {new Date(record.date).toLocaleDateString("en-PK", {
                            weekday: "short", day: "numeric", month: "short", year: "numeric",
                          })}
                        </h3>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span className="tag-pill" style={{
                            background: `${rm?.color}15`, color: rm?.color, border: `1px solid ${rm?.color}28`,
                            boxShadow: `0 0 8px ${rm?.color}15`,
                          }}>
                            {rm?.label}
                          </span>
                          <span style={{ fontSize: 11, color: "#374151", fontFamily: "var(--font-mono)" }}>
                            ⚡ {record.energyLevel}/10
                          </span>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <motion.button
                          className="icon-btn exp"
                          onClick={() => setExpandedId(isExpanded ? null : record._id)}
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ type: "spring", stiffness: 300 }}
                          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                        >
                          <ChevronDown size={15} />
                        </motion.button>
                        <motion.button
                          className="icon-btn del"
                          onClick={() => handleDelete(record._id)}
                          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                        >
                          <Trash2 size={15} />
                        </motion.button>
                      </div>
                    </div>

                    {/* Mini stats grid */}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 8 }}>
                      {[
                        { label: "Weight",  value: record.weight ? `${record.weight}kg` : "—",  color: "#4ade80" },
                        { label: "Body Fat",value: record.bodyFat ? `${record.bodyFat}%` : "—", color: "#fbbf24" },
                        { label: "Bench",   value: record.performanceMetrics?.maxBenchPress ? `${record.performanceMetrics.maxBenchPress}kg` : "—", color: "#60a5fa" },
                        { label: "Squat",   value: record.performanceMetrics?.maxSquat ? `${record.performanceMetrics.maxSquat}kg` : "—",          color: "#c084fc" },
                        { label: "Deadlift",value: record.performanceMetrics?.maxDeadlift ? `${record.performanceMetrics.maxDeadlift}kg` : "—",     color: "#f472b6" },
                        { label: "Run",     value: record.performanceMetrics?.runDistance ? `${record.performanceMetrics.runDistance}km` : "—",     color: "#22d3ee" },
                      ].map((stat, j) => (
                        <motion.div
                          key={j}
                          style={{
                            borderRadius: 12, padding: "8px 4px", textAlign: "center",
                            background: `${stat.color}08`, border: `1px solid ${stat.color}18`,
                            cursor: "default",
                          }}
                          whileHover={{ scale: 1.06, background: `${stat.color}14` }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <p style={{ fontFamily: "var(--font-head)", fontSize: 13, fontWeight: 800, color: stat.color, marginBottom: 2 }}>
                            {stat.value}
                          </p>
                          <p style={{ fontSize: 9, color: "#374151", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: 0.5 }}>
                            {stat.label}
                          </p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Expandable details */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          className="expand-section"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ type: "spring", stiffness: 300, damping: 28 }}
                        >
                          <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.05)" }}>

                            {/* Measurements */}
                            {record.measurements && Object.values(record.measurements).some((v) => v) && (
                              <div style={{ marginBottom: 12 }}>
                                <p style={{ fontSize: 10, color: "#374151", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 8 }}>
                                  📏 Measurements
                                </p>
                                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                  {Object.entries(record.measurements).map(([k, v]) =>
                                    v ? (
                                      <span key={k} className="tag-pill" style={{
                                        background: "rgba(96,165,250,0.1)", color: "#60a5fa",
                                        border: "1px solid rgba(96,165,250,0.2)",
                                      }}>
                                        {k}: {v}cm
                                      </span>
                                    ) : null
                                  )}
                                </div>
                              </div>
                            )}

                            {/* Notes */}
                            {record.notes && (
                              <div style={{
                                borderRadius: 12, padding: "12px 14px",
                                background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)",
                              }}>
                                <p style={{ fontSize: 10, color: "#374151", fontFamily: "var(--font-mono)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>
                                  📝 Notes
                                </p>
                                <p style={{ fontSize: 13, color: "#9ca3af", fontFamily: "var(--font-mono)", lineHeight: 1.6 }}>
                                  {record.notes}
                                </p>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default ProgressTracker;