import { useState, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart,
} from 'recharts';
import {
  BarChart2, TrendingUp, Apple, Dumbbell,
  Flame, Clock, Target, Zap, Activity
} from 'lucide-react';

const API    = 'http://localhost:5000/api';
const COLORS = ['#22c55e', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444'];

/* ─── animated counter ─── */
const Counter = ({ to, duration = 1.5, suffix = '' }) => {
  const [val, setVal] = useState(0);
  const ref           = useRef(null);
  const inView        = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const steps = 60;
    const inc   = to / steps;
    const id    = setInterval(() => {
      start += inc;
      if (start >= to) { setVal(to); clearInterval(id); }
      else setVal(Math.floor(start));
    }, (duration * 1000) / steps);
    return () => clearInterval(id);
  }, [inView, to, duration]);

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
};

/* ─── custom tooltip ─── */
const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(10,10,20,0.95)',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: '12px', padding: '12px 16px',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
    }}>
      <p style={{ color: '#9ca3af', fontSize: '12px', marginBottom: '6px', fontWeight: '600' }}>{label}</p>
      {payload.map((e, i) => (
        <p key={i} style={{ color: e.color || e.fill || '#22c55e', fontSize: '13px', fontWeight: '700' }}>
          {e.name}: <span style={{ color: '#fff' }}>{e.value}</span>
        </p>
      ))}
    </div>
  );
};

/* ─── section card ─── */
const Card = ({ children, delay = 0, style = {} }) => (
  <motion.div
    initial={{ opacity: 0, y: 32, scale: 0.97 }}
    animate={{ opacity: 1, y: 0,  scale: 1    }}
    transition={{ delay, type: 'spring', stiffness: 100, damping: 18 }}
    whileHover={{ y: -5, boxShadow: '0 28px 60px rgba(0,0,0,0.55), 0 0 40px rgba(34,197,94,0.06)' }}
    style={{
      background: 'rgba(255,255,255,0.025)',
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: '22px', padding: '26px',
      transition: 'box-shadow 0.3s, transform 0.3s',
      ...style,
    }}
  >
    {children}
  </motion.div>
);

/* ─── stat card ─── */
const StatCard = ({ icon: Icon, label, value, color, suffix = '', delay }) => {
  const ref    = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24, scale: 0.93 }}
      animate={{ opacity: 1, y: 0,  scale: 1    }}
      transition={{ delay, type: 'spring', stiffness: 120 }}
      whileHover={{ y: -6, boxShadow: `0 24px 50px rgba(0,0,0,0.5), 0 0 30px ${color}20` }}
      style={{
        background: 'rgba(255,255,255,0.025)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '20px', padding: '22px',
        position: 'relative', overflow: 'hidden',
        cursor: 'default',
        transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
      }}
    >
      {/* glow */}
      <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '110px', height: '110px', borderRadius: '50%', background: `radial-gradient(circle,${color}20 0%,transparent 70%)`, pointerEvents: 'none' }} />
      {/* top stripe */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: `linear-gradient(90deg,${color},${color}30)`, borderRadius: '20px 20px 0 0' }} />

      <div style={{ width: '44px', height: '44px', borderRadius: '13px', background: `${color}18`, border: `1px solid ${color}28`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
        <Icon size={22} color={color} />
      </div>

      <p style={{ color, fontSize: '30px', fontWeight: '900', lineHeight: 1, marginBottom: '6px' }}>
        {inView ? <Counter to={typeof value === 'number' ? value : 0} suffix={suffix} /> : '0'}
      </p>
      <p style={{ color: '#6b7280', fontSize: '13px', fontWeight: '500' }}>{label}</p>
    </motion.div>
  );
};

/* ─── animated progress bar ─── */
const PBar = ({ label, value, max, color, suffix, delay }) => {
  const pct = Math.min(max > 0 ? (value / max) * 100 : 0, 100);
  const ref  = useRef(null);
  const inV  = useInView(ref, { once: true });

  return (
    <div ref={ref} style={{ marginBottom: '18px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
        <span style={{ color: '#9ca3af', fontSize: '13px', fontWeight: '500' }}>{label}</span>
        <span style={{ color, fontWeight: '800', fontSize: '14px' }}>
          {inV ? <Counter to={value} suffix={suffix} /> : `0${suffix}`}
        </span>
      </div>
      <div style={{ height: '7px', background: 'rgba(255,255,255,0.06)', borderRadius: '7px', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: inV ? `${pct}%` : 0 }}
          transition={{ duration: 1.2, delay: delay || 0, ease: 'easeOut' }}
          style={{ height: '100%', background: `linear-gradient(90deg,${color},${color}70)`, borderRadius: '7px', boxShadow: `0 0 10px ${color}50` }}
        />
      </div>
    </div>
  );
};

/* ─── empty state ─── */
const Empty = ({ emoji, text }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', gap: '12px' }}>
    <div style={{ fontSize: '48px', opacity: 0.35 }}>{emoji}</div>
    <p style={{ color: '#4b5563', fontSize: '14px' }}>{text}</p>
  </div>
);

/* ═══════════════════════════════════════════ */
const Analytics = () => {
  const [wa,  setWa]  = useState(null);
  const [na,  setNa]  = useState(null);
  const [pd,  setPd]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [wR, nR, pR] = await Promise.all([
        axios.get(`${API}/workouts/analytics`),
        axios.get(`${API}/nutrition/analytics`),
        axios.get(`${API}/progress`),
      ]);
      setWa(wR.data);
      setNa(nR.data);
      setPd(pR.data.slice(0, 10).reverse());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  /* derived data */
  const catData = wa?.categoryBreakdown
    ? Object.entries(wa.categoryBreakdown).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1), value,
      }))
    : [];

  const macroData = na
    ? [
        { name: 'Protein', value: Math.round(na.totalProtein || 0), color: '#22c55e' },
        { name: 'Carbs',   value: Math.round(na.totalCarbs   || 0), color: '#3b82f6' },
        { name: 'Fats',    value: Math.round(na.totalFats    || 0), color: '#f59e0b' },
      ]
    : [];

  const weightData = pd.filter(p => p.weight).map(p => ({
    date   : new Date(p.date).toLocaleDateString('en-PK', { month: 'short', day: 'numeric' }),
    weight : p.weight,
    energy : p.energyLevel,
  }));

  const compRate = wa?.totalWorkouts > 0
    ? Math.round((wa.completedWorkouts / wa.totalWorkouts) * 100) : 0;

  /* loading */
  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '16px' }}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        style={{ width: '48px', height: '48px', border: '3px solid rgba(34,197,94,0.2)', borderTopColor: '#22c55e', borderRadius: '50%' }}
      />
      <motion.p animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ color: '#6b7280', fontSize: '15px' }}>
       Loading ...
      </motion.p>
    </div>
  );

  /* ── render ── */
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '46px', height: '46px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(34,197,94,0.3)' }}>
            <BarChart2 size={22} color="#000" />
          </div>
          <div>
            <h1 style={{ fontSize: 'clamp(22px,4vw,30px)', fontWeight: '900', color: '#fff', letterSpacing: '-0.5px' }}>Analytics</h1>
            <p style={{ color: '#6b7280', fontSize: '14px' }}>Detailed Analysis Of Your Fitness Journey </p>
          </div>
        </div>

        {/* Tab Pills */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '5px' }}>
          {[
            { id: 'overview',   label: '📊 Overview'  },
            { id: 'nutrition',  label: '🥗 Nutrition'  },
            { id: 'progress',   label: '📈 Progress'   },
          ].map(t => (
            <motion.button
              key={t.id}
              onClick={() => setTab(t.id)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              style={{
                padding: '8px 16px', borderRadius: '10px', cursor: 'pointer',
                fontSize: '13px', fontWeight: '600', border: 'none',
                background: tab === t.id ? 'rgba(34,197,94,0.15)' : 'transparent',
                color: tab === t.id ? '#22c55e' : '#6b7280',
                outline: tab === t.id ? '1px solid rgba(34,197,94,0.3)' : 'none',
                transition: 'all 0.2s',
              }}
            >
              {t.label}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* ── Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: '14px' }}>
        <StatCard icon={Dumbbell}   label="Total Workouts"   value={wa?.totalWorkouts         || 0} color="#22c55e" delay={0.05} />
        <StatCard icon={Target}     label="Completed"         value={wa?.completedWorkouts      || 0} color="#3b82f6" delay={0.10} />
        <StatCard icon={Flame}      label="Calories Burned"   value={wa?.totalCaloriesBurned    || 0} color="#f59e0b" delay={0.15} />
        <StatCard icon={Apple}      label="Avg Daily Cal"     value={na?.avgDailyCalories       || 0} color="#a855f7" delay={0.20} />
        <StatCard icon={Clock}      label="Minutes Trained"   value={wa?.totalDuration          || 0} color="#06b6d4" delay={0.25} suffix=" m" />
        <StatCard icon={TrendingUp} label="Completion Rate"   value={compRate}                        color="#22c55e" delay={0.30} suffix="%" />
      </div>

      <AnimatePresence mode="wait">

        {/* ══════════ OVERVIEW TAB ══════════ */}
        {tab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0  }}
            exit   ={{ opacity: 0, x: -20 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: '20px' }}
          >
            {/* Workout Categories Donut */}
            <Card delay={0.1}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Dumbbell size={16} color="#22c55e" />
                </div>
                <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>Workout Categories</h2>
              </div>
              {catData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={catData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value" strokeWidth={0}>
                        {catData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<Tip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginTop: '8px' }}>
                    {catData.map((c, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[i % COLORS.length] }} />
                        <span style={{ color: '#9ca3af', fontSize: '12px' }}>{c.name} ({c.value})</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : <Empty emoji="🏋️" text="Workouts add karo" />}
            </Card>

            {/* Performance Summary */}
            <Card delay={0.15}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Activity size={16} color="#3b82f6" />
                </div>
                <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>Performance Summary</h2>
              </div>

              <PBar label="Completion Rate"     value={compRate}                    max={100} color="#22c55e" suffix="%" delay={0.3} />
              <PBar label="Total Minutes"        value={wa?.totalDuration         || 0} max={500} color="#3b82f6" suffix=" min" delay={0.45} />
              <PBar label="Calories Burned"      value={wa?.totalCaloriesBurned   || 0} max={5000} color="#f59e0b" suffix=" kcal" delay={0.6} />
              <PBar label="Avg Daily Calories"   value={na?.avgDailyCalories      || 0} max={3000} color="#a855f7" suffix=" kcal" delay={0.75} />

              {/* Completion Ring */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '20px', padding: '16px', background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.12)', borderRadius: '14px' }}>
                <svg width="60" height="60" style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
                  <circle cx="30" cy="30" r="24" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
                  <motion.circle
                    cx="30" cy="30" r="24" fill="none"
                    stroke="#22c55e" strokeWidth="7" strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 24}
                    initial={{ strokeDashoffset: 2 * Math.PI * 24 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 24 * (1 - compRate / 100) }}
                    transition={{ duration: 1.5, ease: 'easeOut', delay: 0.4 }}
                    style={{ filter: 'drop-shadow(0 0 6px rgba(34,197,94,0.6))' }}
                  />
                </svg>
                <div>
                  <p style={{ color: '#22c55e', fontSize: '26px', fontWeight: '900', lineHeight: 1 }}>{compRate}%</p>
                  <p style={{ color: '#6b7280', fontSize: '13px' }}>Workouts completed</p>
                  <p style={{ color: '#4b5563', fontSize: '11px', marginTop: '2px' }}>
                    {wa?.completedWorkouts || 0} of {wa?.totalWorkouts || 0} done
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* ══════════ NUTRITION TAB ══════════ */}
        {tab === 'nutrition' && (
          <motion.div
            key="nutrition"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0  }}
            exit   ={{ opacity: 0, x: -20 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: '20px' }}
          >
            {/* Macro Bar Chart */}
            <Card delay={0.1}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Apple size={16} color="#22c55e" />
                </div>
                <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>Macronutrients (7 Days)</h2>
              </div>
              {macroData.some(m => m.value > 0) ? (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={macroData} barSize={52}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="#4b5563" tick={{ fontSize: 13, fontWeight: 600 }} axisLine={false} tickLine={false} />
                    <YAxis stroke="#4b5563" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<Tip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                    <Bar dataKey="value" radius={[10, 10, 4, 4]}>
                      {macroData.map((e, i) => (
                        <Cell key={i} fill={e.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <Empty emoji="🥗" text="Meals log karo" />}
            </Card>

            {/* Macro Summary Cards */}
            <Card delay={0.15}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Zap size={16} color="#a855f7" />
                </div>
                <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>Nutrition Summary</h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { label: 'Total Calories (7d)',  val: Math.round(na?.totalCalories || 0), color: '#f59e0b', icon: '🔥', max: 14000 },
                  { label: 'Total Protein',         val: Math.round(na?.totalProtein  || 0), color: '#22c55e', icon: '💪', max: 1000  },
                  { label: 'Total Carbs',           val: Math.round(na?.totalCarbs    || 0), color: '#3b82f6', icon: '🌾', max: 2000  },
                  { label: 'Total Fats',            val: Math.round(na?.totalFats     || 0), color: '#f59e0b', icon: '🥑', max: 500   },
                  { label: 'Avg Daily Calories',    val: na?.avgDailyCalories          || 0, color: '#a855f7', icon: '📊', max: 3000  },
                ].map((m, i) => {
                  const pct = Math.min((m.val / m.max) * 100, 100);
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0  }}
                      transition={{ delay: i * 0.07 }}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '13px' }}
                    >
                      <span style={{ fontSize: '20px', width: '28px', textAlign: 'center', flexShrink: 0 }}>{m.icon}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                          <span style={{ color: '#9ca3af', fontSize: '12px' }}>{m.label}</span>
                          <span style={{ color: m.color, fontWeight: '800', fontSize: '13px' }}>{m.val.toLocaleString()}</span>
                        </div>
                        <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 1, delay: 0.3 + i * 0.1, ease: 'easeOut' }}
                            style={{ height: '100%', background: m.color, borderRadius: '4px', boxShadow: `0 0 6px ${m.color}60` }}
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          </motion.div>
        )}

        {/* ══════════ PROGRESS TAB ══════════ */}
        {tab === 'progress' && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0  }}
            exit   ={{ opacity: 0, x: -20 }}
            style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
          >
            {/* Weight Area Chart */}
            <Card delay={0.1}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TrendingUp size={16} color="#22c55e" />
                </div>
                <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>Weight Progress</h2>
                {weightData.length > 0 && (
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                    {weightData[0]?.weight && weightData[weightData.length - 1]?.weight && (
                      <span style={{
                        padding: '4px 12px', borderRadius: '50px', fontSize: '12px', fontWeight: '700',
                        background: weightData[weightData.length-1].weight <= weightData[0].weight
                          ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                        color: weightData[weightData.length-1].weight <= weightData[0].weight
                          ? '#22c55e' : '#ef4444',
                        border: `1px solid ${weightData[weightData.length-1].weight <= weightData[0].weight
                          ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                      }}>
                        {weightData[weightData.length-1].weight <= weightData[0].weight ? '📉 Losing' : '📈 Gaining'}
                      </span>
                    )}
                  </div>
                )}
              </div>
              {weightData.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={weightData}>
                    <defs>
                      <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0}   />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="date" stroke="#4b5563" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis stroke="#4b5563" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} domain={['auto','auto']} />
                    <Tooltip content={<Tip />} />
                    <Area
                      type="monotone" dataKey="weight" name="Weight (kg)"
                      stroke="#22c55e" strokeWidth={2.5}
                      fill="url(#wGrad)"
                      dot={{ fill: '#22c55e', r: 5, strokeWidth: 0 }}
                      activeDot={{ r: 7, fill: '#22c55e', boxShadow: '0 0 10px rgba(34,197,94,0.6)' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <Empty emoji="⚖️" text="Progress data record karo" />}
            </Card>

            {/* Energy Level */}
            <Card delay={0.15}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Zap size={16} color="#f59e0b" />
                </div>
                <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>Energy Level Trend</h2>
              </div>
              {weightData.filter(d => d.energy).length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={weightData.filter(d => d.energy)}>
                    <defs>
                      <linearGradient id="eGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}   />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="date" stroke="#4b5563" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis stroke="#4b5563" tick={{ fontSize: 11 }} domain={[0, 10]} axisLine={false} tickLine={false} />
                    <Tooltip content={<Tip />} />
                    <Area
                      type="monotone" dataKey="energy" name="Energy (1-10)"
                      stroke="#f59e0b" strokeWidth={2.5}
                      fill="url(#eGrad)"
                      dot={{ fill: '#f59e0b', r: 5, strokeWidth: 0 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <Empty emoji="⚡" text="Progress record karo" />}
            </Card>

            {/* Recent Records Table */}
            {pd.length > 0 && (
              <Card delay={0.2}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Activity size={16} color="#a855f7" />
                  </div>
                  <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>Recent Records</h2>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 6px' }}>
                    <thead>
                      <tr>
                        {['Date', 'Weight', 'Body Fat', 'Energy', 'Mood'].map(h => (
                          <th key={h} style={{ color: '#6b7280', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.8px', padding: '0 14px 8px', textAlign: 'left' }}>
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pd.slice(0, 6).map((r, i) => (
                        <motion.tr
                          key={r._id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.06 }}
                          style={{ background: 'rgba(255,255,255,0.025)' }}
                        >
                          {[
                            new Date(r.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' }),
                            r.weight   ? `${r.weight}kg`   : '—',
                            r.bodyFat  ? `${r.bodyFat}%`   : '—',
                            r.energyLevel ? `${r.energyLevel}/10` : '—',
                            r.mood || '—',
                          ].map((cell, j) => (
                            <td key={j} style={{
                              padding: '11px 14px', color: j === 0 ? '#9ca3af' : '#e5e7eb',
                              fontSize: '13px', fontWeight: j === 0 ? '400' : '600',
                              borderTop: '1px solid rgba(255,255,255,0.04)',
                              borderBottom: '1px solid rgba(255,255,255,0.04)',
                              borderLeft:  j === 0 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                              borderRight: j === 4 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                              borderRadius: j === 0 ? '10px 0 0 10px' : j === 4 ? '0 10px 10px 0' : 'none',
                            }}>
                              {cell}
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Analytics;