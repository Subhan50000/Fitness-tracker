import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, Edit, Dumbbell, Search,
  X, Check, Flame, Clock, Zap, ChevronDown,
  Filter, MoreVertical, Activity
} from 'lucide-react';

const API = 'http://localhost:5000/api';
const categories = ['strength', 'cardio', 'flexibility', 'sports', 'other'];

const catConfig = {
  strength:    { color: '#4ade80', glow: 'rgba(74,222,128,0.4)',  icon: '🏋️', label: 'Strength',    accent: '#166534' },
  cardio:      { color: '#fb923c', glow: 'rgba(251,146,60,0.4)',  icon: '🏃', label: 'Cardio',      accent: '#7c2d12' },
  flexibility: { color: '#c084fc', glow: 'rgba(192,132,252,0.4)', icon: '🧘', label: 'Flexibility', accent: '#581c87' },
  sports:      { color: '#60a5fa', glow: 'rgba(96,165,250,0.4)',  icon: '⚽', label: 'Sports',      accent: '#1e3a8a' },
  other:       { color: '#94a3b8', glow: 'rgba(148,163,184,0.3)', icon: '⚡', label: 'Other',       accent: '#334155' },
};

/* ── Inject global CSS ── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap');

  :root {
    --bg:      #04040e;
    --surface: #080814;
    --card:    #0c0c1e;
    --border:  rgba(255,255,255,0.06);
    --green:   #4ade80;
    --orange:  #fb923c;
    --purple:  #c084fc;
    --blue:    #60a5fa;
    --fhead:   'Outfit', sans-serif;
    --fmono:   'JetBrains Mono', monospace;
  }

  /* ── Background cosmos ── */
  .wt-bg {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    background:
      radial-gradient(ellipse 100% 60% at 0% 0%,   rgba(74,222,128,0.07)  0%, transparent 55%),
      radial-gradient(ellipse 70%  50% at 100% 60%, rgba(96,165,250,0.06)  0%, transparent 50%),
      radial-gradient(ellipse 50%  70% at 50% 100%, rgba(192,132,252,0.05) 0%, transparent 60%);
    animation: bgBreath 10s ease-in-out infinite alternate;
  }
  @keyframes bgBreath {
    0%   { opacity: 0.8; }
    100% { opacity: 1; }
  }

  /* ── Hex grid ── */
  .wt-hex {
    position: fixed; inset: 0; pointer-events: none; z-index: 0; opacity: 0.4;
    background-image:
      linear-gradient(rgba(74,222,128,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(74,222,128,0.04) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(ellipse 70% 70% at 50% 50%, black 30%, transparent 100%);
  }

  /* ── Floating particles ── */
  .wt-particles {
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
  }
  .wt-particles::before, .wt-particles::after {
    content: '';
    position: absolute;
    background-image:
      radial-gradient(1px 1px at 10% 20%,  rgba(74,222,128,0.7)  0%, transparent 100%),
      radial-gradient(1px 1px at 80% 10%,  rgba(96,165,250,0.5)  0%, transparent 100%),
      radial-gradient(1px 1px at 35% 75%,  rgba(192,132,252,0.6) 0%, transparent 100%),
      radial-gradient(2px 2px at 65% 45%,  rgba(74,222,128,0.4)  0%, transparent 100%),
      radial-gradient(1px 1px at 90% 85%,  rgba(251,146,60,0.5)  0%, transparent 100%),
      radial-gradient(1px 1px at 20% 55%,  rgba(255,255,255,0.3) 0%, transparent 100%),
      radial-gradient(1.5px 1.5px at 55% 90%, rgba(96,165,250,0.6) 0%, transparent 100%);
    inset: 0;
    animation: particleFloat 20s linear infinite;
  }
  .wt-particles::after {
    animation-delay: -10s;
    background-image:
      radial-gradient(1px 1px at 50% 30%,  rgba(192,132,252,0.5) 0%, transparent 100%),
      radial-gradient(1px 1px at 15% 70%,  rgba(74,222,128,0.4)  0%, transparent 100%),
      radial-gradient(1px 1px at 75% 60%,  rgba(251,146,60,0.5)  0%, transparent 100%),
      radial-gradient(2px 2px at 30% 10%,  rgba(255,255,255,0.3) 0%, transparent 100%),
      radial-gradient(1px 1px at 88% 35%,  rgba(96,165,250,0.6)  0%, transparent 100%);
  }
  @keyframes particleFloat {
    0%   { transform: translateY(0)    rotate(0deg); }
    100% { transform: translateY(-30px) rotate(2deg); }
  }

  /* ── Giant orbs ── */
  .wt-orb {
    position: fixed; border-radius: 50%; pointer-events: none; z-index: 0; filter: blur(100px);
  }
  .wt-orb-a {
    width: 600px; height: 600px; top: -200px; left: -200px;
    background: radial-gradient(circle, rgba(74,222,128,0.08), transparent 70%);
    animation: orbA 14s ease-in-out infinite alternate;
  }
  .wt-orb-b {
    width: 500px; height: 500px; bottom: -150px; right: -150px;
    background: radial-gradient(circle, rgba(96,165,250,0.07), transparent 70%);
    animation: orbB 11s ease-in-out infinite alternate;
  }
  @keyframes orbA { 0% { transform: translate(0,0) scale(1); } 100% { transform: translate(100px,60px) scale(1.1); } }
  @keyframes orbB { 0% { transform: translate(0,0) scale(1); } 100% { transform: translate(-70px,-50px) scale(1.08); } }

  /* ── Tilt card base ── */
  .wt-tilt {
    transform-style: preserve-3d;
    transition: transform 0.08s linear;
  }

  /* ── Workout card ── */
  .wt-card {
    position: relative; overflow: hidden; border-radius: 22px;
    background: linear-gradient(145deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01));
    border: 1px solid rgba(255,255,255,0.07);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
    transform-style: preserve-3d;
  }
  .wt-card:hover { border-color: rgba(255,255,255,0.14); }

  /* Top neon stripe */
  .wt-card-stripe {
    position: absolute; top: 0; left: 0; right: 0; height: 2px; border-radius: 22px 22px 0 0;
  }
  /* Scan line */
  .wt-card-scan {
    position: absolute; inset: 0; border-radius: 22px; overflow: hidden; pointer-events: none;
  }
  .wt-card-scan::after {
    content: '';
    position: absolute; left: 0; right: 0; height: 1px; opacity: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
    transition: opacity 0.3s;
    animation: none;
  }
  .wt-card:hover .wt-card-scan::after {
    opacity: 1;
    animation: cardScan 2s linear infinite;
  }
  @keyframes cardScan {
    0%   { top: 0; }
    100% { top: 100%; }
  }

  /* Corner accent */
  .wt-card::after {
    content: '';
    position: absolute; bottom: 0; right: 0;
    width: 80px; height: 80px; border-radius: 22px 0;
    opacity: 0; transition: opacity 0.3s;
    pointer-events: none;
  }
  .wt-card:hover::after { opacity: 1; }

  /* ── Stat mini cards ── */
  .stat-mini {
    border-radius: 14px; padding: 12px 8px; text-align: center;
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.06);
    transition: transform 0.2s ease, background 0.2s ease;
    position: relative; overflow: hidden;
  }
  .stat-mini::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, transparent 60%);
    pointer-events: none;
  }
  .stat-mini:hover { transform: translateY(-3px) scale(1.04); }

  /* ── Summary top cards ── */
  .sum-card {
    border-radius: 18px; padding: 18px 14px; text-align: center;
    position: relative; overflow: hidden;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    cursor: default;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .sum-card:hover { transform: translateY(-5px) scale(1.03); }
  .sum-card .sum-glow {
    position: absolute; inset: 0; opacity: 0; border-radius: 18px;
    transition: opacity 0.4s; pointer-events: none;
  }
  .sum-card:hover .sum-glow { opacity: 1; }
  .sum-card .sum-shimmer {
    position: absolute; inset: 0; border-radius: 18px;
    background: linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.05) 50%, transparent 60%);
    transform: translateX(-100%);
  }
  .sum-card:hover .sum-shimmer {
    transform: translateX(100%);
    transition: transform 0.6s ease;
  }
  .sum-card-icon {
    width: 44px; height: 44px; border-radius: 12px; font-size: 20px;
    display: flex; align-items: center; justify-content: center; margin: 0 auto 10px;
  }

  /* ── Header button ── */
  .wt-btn {
    display: flex; align-items: center; gap: 8px;
    padding: 13px 26px; border-radius: 16px; border: none;
    font-family: var(--fhead); font-weight: 800; font-size: 15px;
    color: #000; cursor: pointer; position: relative; overflow: hidden;
    transition: transform 0.15s ease, box-shadow 0.15s ease;
  }
  .wt-btn:hover { transform: translateY(-2px) scale(1.03); }
  .wt-btn:active { transform: scale(0.97); }
  .wt-btn-shine {
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.25), transparent);
    transform: translateX(-100%) skewX(-15deg);
    animation: wtBtnShine 2.8s ease-in-out infinite;
  }
  @keyframes wtBtnShine {
    0%  { transform: translateX(-100%) skewX(-15deg); }
    45% { transform: translateX(200%)  skewX(-15deg); }
    100%{ transform: translateX(200%)  skewX(-15deg); }
  }

  /* ── Search bar ── */
  .wt-search-wrap {
    display: flex; gap: 12px; flex-wrap: wrap; align-items: center;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 18px; padding: 14px 16px;
    transition: border-color 0.2s ease;
  }
  .wt-search-wrap:focus-within { border-color: rgba(74,222,128,0.25); box-shadow: 0 0 0 2px rgba(74,222,128,0.06); }

  /* ── Input ── */
  .wt-input {
    width: 100%; background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 12px; padding: 11px 14px;
    color: #e2e8f0; font-size: 14px; font-family: var(--fhead);
    outline: none; transition: all 0.2s; box-sizing: border-box;
  }
  .wt-input:focus {
    border-color: rgba(74,222,128,0.5);
    background: rgba(74,222,128,0.05);
    box-shadow: 0 0 0 3px rgba(74,222,128,0.08), 0 0 20px rgba(74,222,128,0.06);
  }
  .wt-input::placeholder { color: #374151; }
  .wt-input::-webkit-outer-spin-button,
  .wt-input::-webkit-inner-spin-button { -webkit-appearance: none; }
  select.wt-input { cursor: pointer; appearance: none; }

  /* ── Category filter pill ── */
  .cat-pill {
    padding: 7px 14px; border-radius: 50px; cursor: pointer;
    font-size: 12px; font-weight: 700; font-family: var(--fhead);
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    color: #4b5563;
    transition: all 0.2s ease;
  }
  .cat-pill:hover { transform: translateY(-1px); }
  .cat-pill.active { box-shadow: 0 4px 16px var(--pill-glow, rgba(74,222,128,0.3)); }

  /* ── Context menu ── */
  .ctx-menu {
    position: absolute; right: 0; top: 42px; z-index: 50;
    background: #080814;
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 14px; padding: 6px; min-width: 140px;
    box-shadow: 0 24px 48px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04);
    backdrop-filter: blur(20px);
  }
  .ctx-btn {
    display: flex; align-items: center; gap: 8px;
    width: 100%; padding: 10px 12px; border-radius: 10px;
    background: none; border: none; font-size: 13px;
    font-family: var(--fhead); font-weight: 600;
    cursor: pointer; transition: background 0.15s;
  }

  /* ── Modal ── */
  .wt-modal-overlay {
    position: fixed; inset: 0; background: rgba(0,0,0,0.9);
    backdrop-filter: blur(24px); z-index: 1000;
    display: flex; align-items: center; justify-content: center; padding: 20px;
  }
  .wt-modal {
    width: 100%; max-width: 660px; max-height: 92vh;
    background: linear-gradient(145deg, rgba(8,8,20,0.99), rgba(12,6,28,0.99));
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 28px;
    box-shadow: 0 56px 112px rgba(0,0,0,0.8), 0 0 0 1px rgba(74,222,128,0.06),
                inset 0 1px 0 rgba(255,255,255,0.05);
    overflow: hidden; display: flex; flex-direction: column;
  }
  .wt-modal-topbar {
    height: 3px;
    background: linear-gradient(90deg, #4ade80, #22d3ee, #c084fc, #fb923c);
    background-size: 200% 100%;
    animation: topbarSlide 3s linear infinite;
  }
  @keyframes topbarSlide {
    0%   { background-position: 0% 0%; }
    100% { background-position: 200% 0%; }
  }

  /* ── Exercise row ── */
  .ex-row {
    background: rgba(255,255,255,0.025);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px; padding: 14px;
    transition: border-color 0.2s;
  }
  .ex-row:focus-within { border-color: rgba(74,222,128,0.25); }

  /* ── Toggle switch ── */
  .wt-toggle {
    width: 48px; height: 26px; border-radius: 50px; border: none;
    cursor: pointer; position: relative; transition: background 0.3s;
  }
  .wt-toggle-thumb {
    width: 20px; height: 20px; border-radius: 50%; background: #fff;
    position: absolute; top: 3px; transition: left 0.3s cubic-bezier(0.34,1.56,0.64,1);
    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
  }

  /* ── Empty state ── */
  .wt-empty {
    text-align: center; padding: 80px 40px; border-radius: 28px;
    background: rgba(255,255,255,0.015);
    border: 1px dashed rgba(255,255,255,0.08);
  }
  .wt-empty-icon {
    width: 88px; height: 88px; border-radius: 50%;
    margin: 0 auto 20px;
    display: flex; align-items: center; justify-content: center;
    font-size: 40px;
    background: rgba(74,222,128,0.08);
    border: 1px solid rgba(74,222,128,0.15);
    animation: emptyPulse 2.5s ease-in-out infinite;
  }
  @keyframes emptyPulse {
    0%,100% { transform: scale(1) rotate(0deg); box-shadow: 0 0 0 0 rgba(74,222,128,0.2); }
    50%      { transform: scale(1.06) rotate(3deg); box-shadow: 0 0 0 12px rgba(74,222,128,0); }
  }

  /* ── Loading spinner ── */
  .wt-spinner {
    width: 44px; height: 44px; border-radius: 50%;
    border: 3px solid rgba(74,222,128,0.15);
    border-top-color: #4ade80;
    animation: spin 0.8s linear infinite;
    box-shadow: 0 0 20px rgba(74,222,128,0.2);
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── Scrollbar ── */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(74,222,128,0.3); border-radius: 4px; }

  /* ── Neon label ── */
  .field-label {
    display: block; font-size: 11px; font-weight: 700;
    font-family: var(--fmono); text-transform: uppercase; letter-spacing: 1.5px;
    color: #374151; margin-bottom: 7px;
  }
`;

let injected = false;
function injectCSS() {
  if (injected) return; injected = true;
  const s = document.createElement('style');
  s.textContent = CSS;
  document.head.appendChild(s);
}

/* ── 3D Tilt ── */
const Tilt3D = ({ children, className = '', intensity = 10 }) => {
  const ref = useRef(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotX = useSpring(useTransform(y, [-0.5, 0.5], [intensity, -intensity]), { stiffness: 280, damping: 28 });
  const rotY = useSpring(useTransform(x, [-0.5, 0.5], [-intensity, intensity]), { stiffness: 280, damping: 28 });
  const glareX = useTransform(x, [-0.5, 0.5], ['0%', '100%']);
  const glareY = useTransform(y, [-0.5, 0.5], ['0%', '100%']);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', perspective: 900 }}
      onMouseMove={e => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top)  / r.height - 0.5);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
      <motion.div style={{
        position: 'absolute', inset: 0, borderRadius: 'inherit',
        pointerEvents: 'none', zIndex: 2,
        background: useTransform([glareX, glareY], ([gx, gy]) =>
          `radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.07) 0%, transparent 55%)`)
      }} />
    </motion.div>
  );
};

/* ── Animated Number ── */
const ANum = ({ value, suffix = '' }) => {
  const [d, setD] = useState(0);
  useEffect(() => {
    const end = parseFloat(value) || 0;
    if (!end) return;
    let cur = 0;
    const step = (end / 900) * 16;
    const t = setInterval(() => {
      cur += step;
      if (cur >= end) { setD(end); clearInterval(t); }
      else setD(parseFloat(cur.toFixed(0)));
    }, 16);
    return () => clearInterval(t);
  }, [value]);
  return <span>{d}{suffix}</span>;
};

/* ── Workout Card ── */
const WorkoutCard = ({ workout, index, onEdit, onDelete }) => {
  const cfg = catConfig[workout.category] || catConfig.other;
  const [menu, setMenu] = useState(false);

  return (
    <Tilt3D intensity={7}>
      <motion.div
        className="wt-card"
        initial={{ opacity: 0, y: 36, rotateX: -12 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        exit={{ opacity: 0, scale: 0.93 }}
        transition={{ delay: index * 0.055, type: 'spring', stiffness: 140 }}
        whileHover={{ boxShadow: `0 32px 64px rgba(0,0,0,0.55), 0 0 48px ${cfg.glow}` }}
        style={{ padding: 22 }}
      >
        {/* Top stripe */}
        <div className="wt-card-stripe" style={{
          background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}60, transparent)`,
          boxShadow: `0 0 20px ${cfg.glow}`,
        }} />

        {/* Scan line */}
        <div className="wt-card-scan" />

        {/* Corner BG glow */}
        <div style={{
          position: 'absolute', top: -40, right: -40, width: 140, height: 140,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${cfg.color}0a, transparent 70%)`,
          pointerEvents: 'none',
        }} />

        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
            {/* Animated icon box */}
            <motion.div
              whileHover={{ scale: 1.12, rotate: [0, -5, 5, 0] }}
              transition={{ duration: 0.4 }}
              style={{
                width: 46, height: 46, borderRadius: 14, fontSize: 22, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: `linear-gradient(135deg, ${cfg.color}18, ${cfg.color}08)`,
                border: `1px solid ${cfg.color}30`,
                boxShadow: `0 4px 16px ${cfg.glow}`,
              }}
            >
              {cfg.icon}
            </motion.div>

            <div style={{ minWidth: 0 }}>
              <h3 style={{
                color: '#f1f5f9', fontFamily: 'var(--fhead)', fontWeight: 800,
                fontSize: 16, marginBottom: 6,
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>
                {workout.title}
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, alignItems: 'center' }}>
                <span style={{
                  fontSize: 11, padding: '3px 10px', borderRadius: 50, fontWeight: 700,
                  fontFamily: 'var(--fmono)',
                  background: `${cfg.color}14`, color: cfg.color,
                  border: `1px solid ${cfg.color}28`,
                  boxShadow: `0 0 8px ${cfg.glow}`,
                }}>
                  {cfg.icon} {cfg.label}
                </span>
                {workout.completed && (
                  <motion.span
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    style={{
                      fontSize: 11, padding: '3px 10px', borderRadius: 50, fontWeight: 700,
                      fontFamily: 'var(--fmono)',
                      background: 'rgba(74,222,128,0.12)', color: '#4ade80',
                      border: '1px solid rgba(74,222,128,0.25)',
                      display: 'flex', alignItems: 'center', gap: 4,
                    }}
                  >
                    <Check size={9} strokeWidth={3} /> Done
                  </motion.span>
                )}
              </div>
            </div>
          </div>

          {/* Menu */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <motion.button
              onClick={() => setMenu(!menu)}
              whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.08)' }}
              whileTap={{ scale: 0.9 }}
              style={{
                width: 32, height: 32, borderRadius: 9, cursor: 'pointer', color: '#4b5563',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <MoreVertical size={14} />
            </motion.button>
            <AnimatePresence>
              {menu && (
                <motion.div
                  className="ctx-menu"
                  initial={{ opacity: 0, scale: 0.88, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.88, y: -6 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <button className="ctx-btn" style={{ color: '#60a5fa' }}
                    onClick={() => { onEdit(workout); setMenu(false); }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(96,165,250,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <Edit size={13} /> Edit
                  </button>
                  <button className="ctx-btn" style={{ color: '#f87171' }}
                    onClick={() => { onDelete(workout._id); setMenu(false); }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,113,113,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
          {[
            { icon: Activity, label: 'Exercises', value: workout.exercises?.length || 0, color: cfg.color },
            { icon: Clock,    label: 'Duration',  value: `${workout.duration || 0}m`,    color: '#60a5fa' },
            { icon: Flame,    label: 'Calories',  value: workout.caloriesBurned || 0,     color: '#fb923c' },
          ].map((s) => (
            <motion.div
              key={s.label} className="stat-mini"
              whileHover={{ scale: 1.06, background: `${s.color}0e` }}
            >
              <p style={{
                color: s.color, fontWeight: 900, fontSize: 17, lineHeight: 1, marginBottom: 4,
                fontFamily: 'var(--fhead)',
                textShadow: `0 0 16px ${s.color}60`,
              }}>
                {s.value}
              </p>
              <p style={{ color: '#374151', fontSize: 10, fontFamily: 'var(--fmono)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Exercise chips */}
        {workout.exercises?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
            {workout.exercises.slice(0, 3).map((ex, i) => (
              <span key={i} style={{
                fontSize: 11, padding: '4px 10px', borderRadius: 50,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#6b7280', fontFamily: 'var(--fmono)',
              }}>
                {ex.name}
              </span>
            ))}
            {workout.exercises.length > 3 && (
              <span style={{
                fontSize: 11, padding: '4px 10px', borderRadius: 50,
                background: `${cfg.color}10`, color: cfg.color,
                border: `1px solid ${cfg.color}20`,
                fontFamily: 'var(--fmono)',
              }}>
                +{workout.exercises.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Tags */}
        {workout.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
            {workout.tags.map((tag, t) => (
              <span key={t} style={{
                fontSize: 11, padding: '3px 9px', borderRadius: 50,
                fontFamily: 'var(--fmono)',
                background: `${cfg.color}0c`, color: cfg.color,
                border: `1px solid ${cfg.color}1e`,
              }}>
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Date */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 10 }}>
          <p style={{ color: '#1f2937', fontSize: 12, fontFamily: 'var(--fmono)' }}>
            📅 {new Date(workout.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </motion.div>
    </Tilt3D>
  );
};

/* ═══════════════════════════════════════
   MAIN
═══════════════════════════════════════ */
const WorkoutTracker = () => {
  useEffect(() => injectCSS(), []);

  const [workouts,       setWorkouts]       = useState([]);
  const [showForm,       setShowForm]       = useState(false);
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [search,         setSearch]         = useState('');
  const [filterCat,      setFilterCat]      = useState('');
  const [loading,        setLoading]        = useState(false);
  const [formData,       setFormData]       = useState(emptyForm());

  function emptyForm() {
    return {
      title: '', category: 'strength', duration: '', caloriesBurned: '',
      notes: '', tags: '', completed: false,
      exercises: [{ name: '', sets: '', reps: '', weight: '', notes: '' }],
    };
  }

  useEffect(() => { fetchWorkouts(); }, [search, filterCat]);

  const fetchWorkouts = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (search) p.append('search', search);
      if (filterCat) p.append('category', filterCat);
      const { data } = await axios.get(`${API}/workouts?${p}`);
      setWorkouts(data.workouts || []);
    } catch { toast.error('Workouts load nahi hue'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        exercises: formData.exercises.filter(ex => ex.name),
      };
      if (editingWorkout) {
        await axios.put(`${API}/workouts/${editingWorkout._id}`, payload);
        toast.success('Workout update ho gaya! ✅');
      } else {
        await axios.post(`${API}/workouts`, payload);
        toast.success('Workout add ho gaya! 💪');
      }
      resetForm(); fetchWorkouts();
    } catch { toast.error('Kuch galat ho gaya'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yeh workout delete karna chahte ho?')) return;
    try {
      await axios.delete(`${API}/workouts/${id}`);
      toast.success('Workout delete ho gaya');
      fetchWorkouts();
    } catch { toast.error('Delete nahi hua'); }
  };

  const handleEdit = (w) => {
    setEditingWorkout(w);
    setFormData({
      title: w.title, category: w.category,
      duration: w.duration, caloriesBurned: w.caloriesBurned,
      notes: w.notes, tags: w.tags?.join(', ') || '',
      completed: w.completed,
      exercises: w.exercises?.length ? w.exercises : [emptyForm().exercises[0]],
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData(emptyForm()); setEditingWorkout(null); setShowForm(false);
  };

  const addEx    = () => setFormData({ ...formData, exercises: [...formData.exercises, { name:'', sets:'', reps:'', weight:'', notes:'' }] });
  const removeEx = (i) => setFormData({ ...formData, exercises: formData.exercises.filter((_,idx) => idx !== i) });
  const updateEx = (i, f, v) => setFormData({ ...formData, exercises: formData.exercises.map((ex, idx) => idx === i ? { ...ex, [f]: v } : ex) });

  const stats = {
    total:     workouts.length,
    completed: workouts.filter(w => w.completed).length,
    calories:  workouts.reduce((s,w) => s + (w.caloriesBurned || 0), 0),
    minutes:   workouts.reduce((s,w) => s + (w.duration || 0), 0),
  };

  const summaryCards = [
    { label: 'Total',     value: stats.total,     icon: '🏋️', color: '#4ade80', glow: 'rgba(74,222,128,0.3)'  },
    { label: 'Completed', value: stats.completed,  icon: '✅', color: '#60a5fa', glow: 'rgba(96,165,250,0.3)'  },
    { label: 'Calories',  value: stats.calories,   icon: '🔥', color: '#fb923c', glow: 'rgba(251,146,60,0.3)'  },
    { label: 'Minutes',   value: stats.minutes,    icon: '⏱️', color: '#c084fc', glow: 'rgba(192,132,252,0.3)' },
  ];

  return (
    <>
      {/* Background */}
      <div className="wt-bg" />
      <div className="wt-hex" />
      <div className="wt-particles" />
      <div className="wt-orb wt-orb-a" />
      <div className="wt-orb wt-orb-b" />

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 28, paddingBottom: 60 }}>

        {/* ══ HEADER ══ */}
        <motion.div
          initial={{ opacity: 0, y: -36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 180 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Icon */}
            <motion.div
              animate={{ rotateY: [0, 360] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
              style={{
                width: 54, height: 54, borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(74,222,128,0.2), rgba(34,197,94,0.12))',
                border: '1px solid rgba(74,222,128,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 0 32px rgba(74,222,128,0.3)',
              }}
            >
              <Dumbbell size={26} color="#4ade80" style={{ filter: 'drop-shadow(0 0 8px #4ade80)' }} />
            </motion.div>

            <div>
              <h1 style={{
                fontFamily: 'var(--fhead)', fontSize: 'clamp(24px,4vw,32px)', fontWeight: 900,
                background: 'linear-gradient(135deg, #fff 25%, #4ade80 65%, #22d3ee)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                lineHeight: 1.1,
              }}>
                Workout Tracker
              </h1>
              <p style={{ color: '#374151', fontSize: 12, fontFamily: 'var(--fmono)', marginTop: 3 }}>
               Manage Your Workouts💪
                <span style={{
                  display: 'inline-block', width: 2, height: '0.9em',
                  background: '#4ade80', marginLeft: 2, verticalAlign: 'text-bottom',
                  animation: 'wtBlink 1s step-end infinite',
                }} />
              </p>
            </div>
          </div>

          <button
            className="wt-btn"
            onClick={() => setShowForm(true)}
            style={{
              background: 'linear-gradient(135deg, #4ade80, #16a34a)',
              boxShadow: '0 8px 28px rgba(74,222,128,0.35)',
            }}
          >
            <div className="wt-btn-shine" />
            <motion.span animate={{ rotate: [0,90,0] }} transition={{ duration: 2, repeat: Infinity }}>
              <Plus size={18} strokeWidth={2.5} />
            </motion.span>
            Add Workout
          </button>
        </motion.div>

        {/* ══ SUMMARY CARDS ══ */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px,1fr))', gap: 12 }}>
          {summaryCards.map((s, i) => (
            <motion.div
              key={i}
              className="sum-card"
              initial={{ opacity: 0, y: 24, rotateX: -12 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: i * 0.07, type: 'spring', stiffness: 180 }}
              whileHover={{ boxShadow: `0 16px 40px ${s.glow}` }}
            >
              <div className="sum-glow" style={{ background: `radial-gradient(circle at center, ${s.color}15, transparent 70%)` }} />
              <div className="sum-shimmer" />
              <div className="sum-card-icon" style={{ background: `${s.color}14`, border: `1px solid ${s.color}28` }}>
                {s.icon}
              </div>
              <p style={{
                color: s.color, fontWeight: 900, fontSize: 24, lineHeight: 1, marginBottom: 5,
                fontFamily: 'var(--fhead)',
                textShadow: `0 0 20px ${s.color}70`,
              }}>
                <ANum value={s.value} />
              </p>
              <p style={{ color: '#374151', fontSize: 11, fontFamily: 'var(--fmono)', textTransform: 'uppercase', letterSpacing: 1 }}>
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>

        {/* ══ SEARCH & FILTER ══ */}
        <motion.div
          className="wt-search-wrap"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} color="#374151" style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search Your Workout..."
              className="wt-input"
              style={{ paddingLeft: 38 }}
            />
          </div>

          {/* Select */}
          <div style={{ position: 'relative', minWidth: 160 }}>
            <Filter size={13} color="#374151" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <select
              value={filterCat}
              onChange={e => setFilterCat(e.target.value)}
              className="wt-input"
              style={{ paddingLeft: 34, paddingRight: 32 }}
            >
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{catConfig[c].icon} {catConfig[c].label}</option>
              ))}
            </select>
            <ChevronDown size={13} color="#374151" style={{ position: 'absolute', right: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          </div>

          {/* Pills */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {categories.map(c => {
              const active = filterCat === c;
              const cfg = catConfig[c];
              return (
                <motion.button
                  key={c}
                  className={`cat-pill ${active ? 'active' : ''}`}
                  style={active ? {
                    background: `${cfg.color}14`, color: cfg.color,
                    border: `1px solid ${cfg.color}35`,
                    '--pill-glow': cfg.glow,
                  } : {}}
                  whileHover={{ scale: 1.06, y: -1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilterCat(active ? '' : c)}
                >
                  {cfg.icon} {cfg.label}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* ══ FORM MODAL ══ */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              className="wt-modal-overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={e => e.target === e.currentTarget && resetForm()}
            >
              {/* Backdrop orb */}
              <motion.div style={{
                position: 'absolute', width: 500, height: 500, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(74,222,128,0.08), transparent 70%)',
                filter: 'blur(60px)', pointerEvents: 'none',
              }}
                animate={{ x: [0, 60, 0], y: [0, -40, 0] }}
                transition={{ duration: 9, repeat: Infinity }}
              />

              <motion.div
                className="wt-modal"
                initial={{ scale: 0.76, opacity: 0, rotateX: -18 }}
                animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                exit={{ scale: 0.76, opacity: 0, rotateX: 18 }}
                transition={{ type: 'spring', stiffness: 230, damping: 24 }}
              >
                <div className="wt-modal-topbar" />

                {/* Modal header */}
                <div style={{
                  padding: '22px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'rgba(74,222,128,0.025)', flexShrink: 0,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 12,
                      background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 0 20px rgba(74,222,128,0.2)',
                    }}>
                      <Dumbbell size={20} color="#4ade80" style={{ filter: 'drop-shadow(0 0 6px #4ade80)' }} />
                    </div>
                    <div>
                      <h2 style={{
                        fontFamily: 'var(--fhead)', fontSize: 20, fontWeight: 900,
                        background: 'linear-gradient(135deg, #fff, #4ade80)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                      }}>
                        {editingWorkout ? 'Edit Workout' : 'New Workout'}
                      </h2>
                      <p style={{ color: '#374151', fontSize: 11, fontFamily: 'var(--fmono)', marginTop: 3 }}>
                        {editingWorkout ? 'Update Workout' : 'Add New Workout'}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    onClick={resetForm}
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    style={{
                      width: 36, height: 36, borderRadius: 10, cursor: 'pointer', color: '#4b5563',
                      background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    <X size={17} />
                  </motion.button>
                </div>

                {/* Modal body */}
                <div style={{ overflowY: 'auto', flex: 1 }}>
                  <form onSubmit={handleSubmit} style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: 20 }}>

                    {/* Title + Category */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      <div>
                        <label className="field-label">Title *</label>
                        <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                          placeholder="e.g., Morning Strength" className="wt-input" />
                      </div>
                      <div>
                        <label className="field-label">Category</label>
                        <div style={{ position: 'relative' }}>
                          <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="wt-input" style={{ paddingRight: 32 }}>
                            {categories.map(c => <option key={c} value={c}>{catConfig[c].icon} {catConfig[c].label}</option>)}
                          </select>
                          <ChevronDown size={13} color="#374151" style={{ position:'absolute', right:11, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }} />
                        </div>
                      </div>
                    </div>

                    {/* Duration + Calories */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                      <div>
                        <label className="field-label">⏱ Duration (mins)</label>
                        <input type="number" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} placeholder="60" className="wt-input" />
                      </div>
                      <div>
                        <label className="field-label">🔥 Calories Burned</label>
                        <input type="number" value={formData.caloriesBurned} onChange={e => setFormData({...formData, caloriesBurned: e.target.value})} placeholder="300" className="wt-input" />
                      </div>
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="field-label">🏷 Tags (comma separated)</label>
                      <input value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} placeholder="chest, upper body, push" className="wt-input" />
                    </div>

                    {/* Exercises */}
                    <div>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: 12 }}>
                        <label className="field-label" style={{ marginBottom: 0 }}>
                          💪 Exercises ({formData.exercises.length})
                        </label>
                        <motion.button
                          type="button" onClick={addEx}
                          whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
                          style={{
                            display:'flex', alignItems:'center', gap: 5,
                            padding: '6px 12px', borderRadius: 9, cursor: 'pointer',
                            background:'rgba(74,222,128,0.1)', border:'1px solid rgba(74,222,128,0.25)',
                            color:'#4ade80', fontSize: 12, fontWeight: 700, fontFamily:'var(--fmono)',
                          }}
                        >
                          <Plus size={12} /> Add
                        </motion.button>
                      </div>

                      <div style={{ display:'flex', flexDirection:'column', gap: 10, maxHeight: 260, overflowY:'auto', paddingRight: 4 }}>
                        <AnimatePresence>
                          {formData.exercises.map((ex, i) => (
                            <motion.div
                              key={i} className="ex-row"
                              initial={{ opacity: 0, x: -16 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -16, height: 0 }}
                              transition={{ type:'spring', stiffness: 280 }}
                            >
                              <div style={{ display:'flex', gap: 8, marginBottom: 10, alignItems:'center' }}>
                                <div style={{
                                  width: 26, height: 26, borderRadius: 7, flexShrink: 0,
                                  background:'rgba(74,222,128,0.12)', border:'1px solid rgba(74,222,128,0.2)',
                                  display:'flex', alignItems:'center', justifyContent:'center',
                                }}>
                                  <span style={{ color:'#4ade80', fontSize: 11, fontWeight: 800, fontFamily:'var(--fmono)' }}>{i+1}</span>
                                </div>
                                <input value={ex.name} onChange={e => updateEx(i,'name',e.target.value)}
                                  placeholder="Exercise name (e.g., Bench Press)" className="wt-input" style={{ flex: 1 }} />
                                {formData.exercises.length > 1 && (
                                  <motion.button
                                    type="button" onClick={() => removeEx(i)}
                                    whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                                    style={{
                                      width: 30, height: 30, borderRadius: 8, cursor:'pointer', flexShrink: 0,
                                      background:'rgba(248,113,113,0.1)', border:'1px solid rgba(248,113,113,0.2)',
                                      color:'#f87171', display:'flex', alignItems:'center', justifyContent:'center',
                                    }}
                                  >
                                    <X size={12} />
                                  </motion.button>
                                )}
                              </div>
                              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap: 8 }}>
                                {[{f:'sets',p:'Sets'},{f:'reps',p:'Reps'},{f:'weight',p:'Weight (kg)'}].map(({f,p}) => (
                                  <input key={f} type="number" value={ex[f]} onChange={e => updateEx(i,f,e.target.value)}
                                    placeholder={p} className="wt-input" style={{ textAlign:'center', fontSize: 13 }} />
                                ))}
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="field-label">📝 Notes</label>
                      <textarea value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})}
                        placeholder="Workout Notes..." rows={3}
                        className="wt-input" style={{ resize:'none', lineHeight: 1.6 }} />
                    </div>

                    {/* Completed toggle */}
                    <motion.div
                      animate={{ background: formData.completed ? 'rgba(74,222,128,0.07)' : 'rgba(255,255,255,0.02)' }}
                      style={{
                        display:'flex', alignItems:'center', justifyContent:'space-between',
                        padding:'14px 16px', borderRadius: 14,
                        border: `1px solid ${formData.completed ? 'rgba(74,222,128,0.25)' : 'rgba(255,255,255,0.06)'}`,
                        transition: 'border-color 0.3s',
                      }}
                    >
                      <div style={{ display:'flex', alignItems:'center', gap: 10 }}>
                        <Check size={16} color={formData.completed ? '#4ade80' : '#374151'} />
                        <span style={{ color: formData.completed ? '#4ade80' : '#6b7280', fontSize: 14, fontFamily:'var(--fhead)', fontWeight: 600 }}>
                          Mark as Completed
                        </span>
                      </div>
                      <button
                        type="button"
                        className="wt-toggle"
                        onClick={() => setFormData({...formData, completed: !formData.completed})}
                        style={{
                          background: formData.completed
                            ? 'linear-gradient(135deg, #4ade80, #16a34a)'
                            : 'rgba(255,255,255,0.1)',
                          boxShadow: formData.completed ? '0 0 16px rgba(74,222,128,0.4)' : 'none',
                        }}
                      >
                        <div className="wt-toggle-thumb" style={{ left: formData.completed ? 25 : 3 }} />
                      </button>
                    </motion.div>

                    {/* Buttons */}
                    <div style={{ display:'flex', gap: 10, paddingTop: 4 }}>
                      <motion.button
                        type="button" onClick={resetForm}
                        whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.07)' }}
                        whileTap={{ scale: 0.97 }}
                        style={{
                          flex: 1, padding: 14, borderRadius: 14, cursor:'pointer',
                          fontFamily:'var(--fhead)', fontWeight: 700, fontSize: 14, color:'#6b7280',
                          background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.1)',
                        }}
                      >
                        Cancel
                      </motion.button>
                      <button
                        type="submit"
                        className="wt-btn"
                        style={{
                          flex: 2,
                          background: 'linear-gradient(135deg, #4ade80, #16a34a)',
                          boxShadow: '0 8px 28px rgba(74,222,128,0.35)',
                        }}
                      >
                        <div className="wt-btn-shine" />
                        <span style={{ position:'relative', zIndex: 1 }}>
                          {editingWorkout ? '✅ Update Workout' : '💪 Save Workout'}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ══ GRID ══ */}
        {loading ? (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'80px 0', gap: 16 }}>
            <div className="wt-spinner" />
            <p style={{ color:'#374151', fontFamily:'var(--fmono)', fontSize: 13 }}>Workouts load ho rahe hain...</p>
          </div>
        ) : workouts.length === 0 ? (
          <motion.div className="wt-empty" initial={{ opacity:0, scale:0.96 }} animate={{ opacity:1, scale:1 }}>
            <div className="wt-empty-icon">🏋️</div>
            <h3 style={{ fontFamily:'var(--fhead)', fontWeight: 900, fontSize: 20, color:'#374151', marginBottom: 8 }}>
              Koi workout nahi mila
            </h3>
            <p style={{ color:'#1f2937', fontFamily:'var(--fmono)', fontSize: 13, marginBottom: 24 }}>
              {search || filterCat ? 'Change Filter Or Clear Your Search' : 'Add Your First Workout'}
            </p>
            {!search && !filterCat && (
              <button
                className="wt-btn"
                onClick={() => setShowForm(true)}
                style={{
                  background:'linear-gradient(135deg, #4ade80, #16a34a)',
                  boxShadow:'0 8px 24px rgba(74,222,128,0.3)',
                  margin:'0 auto',
                }}
              >
                <div className="wt-btn-shine" />
                <Plus size={16} strokeWidth={2.5} />
                <span style={{ position:'relative', zIndex:1 }}>Add First Workout</span>
              </button>
            )}
          </motion.div>
        ) : (
          <>
            <motion.p
              initial={{ opacity:0 }} animate={{ opacity:1 }}
              style={{ color:'#1f2937', fontSize: 13, fontFamily:'var(--fmono)' }}
            >
              <span style={{ color:'#4ade80', fontWeight: 700, textShadow:'0 0 12px rgba(74,222,128,0.5)' }}>
                {workouts.length}
              </span> workout{workouts.length !== 1 ? 's' : ''} found
            </motion.p>

            <motion.div
              layout
              style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px,1fr))', gap: 18 }}
            >
              <AnimatePresence>
                {workouts.map((w, i) => (
                  <WorkoutCard key={w._id} workout={w} index={i} onEdit={handleEdit} onDelete={handleDelete} />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>

      <style>{`
        @keyframes wtBlink { 0%,100%{opacity:1} 50%{opacity:0} }
      `}</style>
    </>
  );
};

export default WorkoutTracker;