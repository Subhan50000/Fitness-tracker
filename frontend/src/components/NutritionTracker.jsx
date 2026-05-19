import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, Apple, X, Flame,
  Droplets, ChevronLeft, ChevronRight,
  UtensilsCrossed, TrendingUp, Zap
} from 'lucide-react';

const API = 'http://localhost:5000/api';

const mealConfig = {
  breakfast: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: '🌅', label: 'Breakfast', time: 'Subah' },
  lunch: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)', icon: '☀️', label: 'Lunch', time: 'Dopahar' },
  dinner: { color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', icon: '🌙', label: 'Dinner', time: 'Raat' },
  snacks: { color: '#a855f7', bg: 'rgba(168,85,247,0.1)', icon: '🍎', label: 'Snacks', time: 'Beech mein' },
};

const inputStyle = {
  width: '100%',
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: '10px',
  padding: '12px 14px',
  color: '#fff',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  transition: 'all 0.3s ease',
  boxShadow: 'inset 2px 2px 5px rgba(0,0,0,0.1), inset -2px -2px 5px rgba(255,255,255,0.02)',
};

const onFocus = (e) => {
  e.target.style.borderColor = '#3b82f6';
  e.target.style.background = 'rgba(59,130,246,0.08)';
  e.target.style.boxShadow = '0 0 0 4px rgba(59,130,246,0.15), inset 2px 2px 5px rgba(0,0,0,0.1)';
};
const onBlur = (e) => {
  e.target.style.borderColor = 'rgba(255,255,255,0.06)';
  e.target.style.background = 'rgba(255,255,255,0.03)';
  e.target.style.boxShadow = 'inset 2px 2px 5px rgba(0,0,0,0.1), inset -2px -2px 5px rgba(255,255,255,0.02)';
};

// ── Calorie Ring (3D Effect) ──
const CalorieRing = ({ consumed, goal = 2000 }) => {
  const pct = Math.min((consumed / goal) * 100, 100);
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color = pct > 90 ? '#ef4444' : pct > 70 ? '#f59e0b' : '#22c55e';

  return (
    <div style={{ position: 'relative', width: '140px', height: '140px', flexShrink: 0, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))' }}>
      <svg width="140" height="140" style={{ transform: 'rotate(-90deg)', borderRadius: '50%' }}>
        <circle cx="70" cy="70" r={r} fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
        <motion.circle
          cx="70" cy="70" r={r} fill="none"
          stroke={color} strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ - dash }}
          transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
          style={{ filter: `drop-shadow(0 0 10px ${color})` }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02))',
        borderRadius: '50%',
        border: '1px solid rgba(255,255,255,0.1)',
        boxShadow: 'inset 5px 5px 15px rgba(0,0,0,0.3), inset -5px -5px 15px rgba(255,255,255,0.05)',
      }}>
        <span style={{ color, fontSize: '24px', fontWeight: '900', lineHeight: 1, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
          {Math.round(consumed || 0)}
        </span>
        <span style={{ color: '#9ca3af', fontSize: '11px', marginTop: '4px', fontWeight: '500' }}>kcal</span>
      </div>
    </div>
  );
};

// ── Macro Bar (3D Style) ──
const MacroBar = ({ label, value, max, color, icon, unit = 'g' }) => {
  const safeVal = Number(value) || 0;
  const pct = Math.min((safeVal / (max || 1)) * 100, 100);
  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ color: '#9ca3af', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500' }}>
          {icon} {label}
        </span>
        <span style={{ color, fontWeight: '800', fontSize: '14px', textShadow: `0 0 10px ${color}40` }}>
          {Math.round(safeVal)}{unit}
          <span style={{ color: '#6b7280', fontWeight: '400', fontSize: '11px' }}> / {max}{unit}</span>
        </span>
      </div>
      <div style={{ 
        height: '8px', 
        background: 'rgba(0,0,0,0.3)', 
        borderRadius: '10px', 
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.05)',
        boxShadow: 'inset 2px 2px 4px rgba(0,0,0,0.3)'
      }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
          style={{
            height: '100%', borderRadius: '10px',
            background: `linear-gradient(90deg, ${color}, ${color}cc)`,
            boxShadow: `0 0 15px ${color}60`,
          }}
        />
      </div>
    </div>
  );
};

// ── Meal Entry Card (3D Glass) ──
const MealCard = ({ entry, onDelete, index }) => {
  const cfg = mealConfig[entry.mealType] || mealConfig.breakfast;
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, rotateX: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 60, damping: 15 }}
      whileHover={{ 
        y: -8, 
        scale: 1.02,
        boxShadow: `0 25px 50px rgba(0,0,0,0.5), 0 0 30px ${cfg.color}20`,
        zIndex: 10
      }}
      style={{
        background: 'linear-gradient(145deg, rgba(30, 30, 40, 0.9), rgba(20, 20, 25, 0.9))',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '24px',
        overflow: 'hidden',
        cursor: 'default',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)',
      }}
    >
      <div style={{ 
        height: '4px', 
        background: `linear-gradient(90deg, transparent, ${cfg.color}, ${cfg.color}60, transparent)`,
        filter: 'blur(1px)'
      }} />

      <div style={{ padding: '24px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              style={{
                width: '50px', height: '50px', borderRadius: '16px',
                background: `linear-gradient(135deg, ${cfg.bg}, rgba(0,0,0,0.2))`, 
                border: `1px solid ${cfg.color}40`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '24px', flexShrink: 0,
                boxShadow: `0 8px 16px ${cfg.color}20, inset 0 2px 4px rgba(255,255,255,0.1)`,
              }}>
              {cfg.icon}
            </motion.div>
            <div>
              <h3 style={{ color: '#fff', fontWeight: '800', fontSize: '17px', marginBottom: '2px', letterSpacing: '0.3px' }}>
                {cfg.label}
              </h3>
              <p style={{ color: '#6b7280', fontSize: '12px', fontWeight: '500' }}>
                {cfg.time} • {entry.foodItems?.length || 0} items
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: '#f59e0b', fontWeight: '900', fontSize: '19px', lineHeight: 1, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                {Math.round(Number(entry.totalCalories) || 0)}
              </p>
              <p style={{ color: '#6b7280', fontSize: '11px' }}>kcal</p>
            </div>
            <motion.button
              onClick={() => onDelete(entry._id)}
              whileHover={{ scale: 1.15, background: 'rgba(239,68,68,0.2)', boxShadow: '0 0 15px rgba(239,68,68,0.3)' }}
              whileTap={{ scale: 0.9 }}
              style={{
                width: '34px', height: '34px', borderRadius: '10px',
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#ef4444', transition: 'all 0.2s',
                boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
              }}
            >
              <Trash2 size={15} />
            </motion.button>
          </div>
        </div>

        {/* Macros Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '20px' }}>
          {[
            { label: 'Protein', value: Math.round(Number(entry.totalProtein) || 0), color: '#22c55e', icon: '💪' },
            { label: 'Carbs', value: Math.round(Number(entry.totalCarbs) || 0), color: '#3b82f6', icon: '🌾' },
            { label: 'Fats', value: Math.round(Number(entry.totalFats) || 0), color: '#f59e0b', icon: '🥑' },
          ].map(m => (
            <motion.div 
              key={m.label}
              whileHover={{ y: -3 }}
              style={{
                background: 'linear-gradient(160deg, rgba(255,255,255,0.05), rgba(255,255,255,0.01))',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '14px', padding: '12px 8px', textAlign: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)',
              }}>
              <div style={{ fontSize: '15px', marginBottom: '4px' }}>{m.icon}</div>
              <p style={{ color: m.color, fontWeight: '900', fontSize: '16px', lineHeight: 1, marginBottom: '3px', textShadow: `0 0 10px ${m.color}30` }}>
                {m.value}g
              </p>
              <p style={{ color: '#6b7280', fontSize: '10px', fontWeight: '600' }}>{m.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Food Items */}
        {entry.foodItems?.length > 0 && (
          <div style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '14px', padding: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
            <AnimatePresence>
              {(expanded ? entry.foodItems : entry.foodItems.slice(0, 3)).map((item, j) => (
                <motion.div
                  key={j}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  style={{
                    display: 'flex', justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: j < entry.foodItems.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ 
                      width: '8px', height: '8px', borderRadius: '50%', 
                      background: cfg.color, flexShrink: 0,
                      boxShadow: `0 0 8px ${cfg.color}`
                    }} />
                    <span style={{ color: '#e5e7eb', fontSize: '13px', fontWeight: '500' }}>{item.name}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                    <span style={{ color: '#9ca3af', fontSize: '12px' }}>
                      {item.quantity}{item.unit}
                    </span>
                    {item.calories > 0 && (
                      <span style={{ color: '#f59e0b', fontSize: '12px', fontWeight: '700', background: 'rgba(245,158,11,0.1)', padding: '2px 6px', borderRadius: '6px' }}>
                        {item.calories} cal
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {entry.foodItems.length > 3 && (
              <button
                onClick={() => setExpanded(!expanded)}
                style={{
                  marginTop: '10px', background: 'none', border: 'none',
                  color: cfg.color, fontSize: '12px', fontWeight: '700',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
                  textTransform: 'uppercase', letterSpacing: '0.5px'
                }}
              >
                {expanded ? '▲ Less dikhao' : `▼ +${entry.foodItems.length - 3} more items`}
              </button>
            )}
          </div>
        )}

        {/* Water */}
        {entry.waterIntake > 0 && (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{
              marginTop: '16px', padding: '10px 14px',
              background: 'linear-gradient(90deg, rgba(59,130,246,0.15), rgba(59,130,246,0.05))',
              border: '1px solid rgba(59,130,246,0.25)',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center', gap: '10px',
              boxShadow: '0 4px 15px rgba(59,130,246,0.15)',
            }}>
            <div style={{ 
              width: '28px', height: '28px', borderRadius: '8px', 
              background: 'rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
            }}>
              <Droplets size={14} color="#3b82f6" />
            </div>
            <span style={{ color: '#93c5fd', fontSize: '13px', fontWeight: '600' }}>
              {entry.waterIntake} ml water
            </span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// ── Main Component ──
const NutritionTracker = () => {
  const [entries, setEntries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    mealType: 'breakfast',
    notes: '',
    waterIntake: '',
    foodItems: [{ name: '', quantity: '', unit: 'g', calories: '', protein: '', carbs: '', fats: '' }],
  });

  useEffect(() => { fetchEntries(); }, [selectedDate]);

  const fetchEntries = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/nutrition?date=${selectedDate}`);
      console.log('--- GET ENTRIES FROM BACKEND ---', data);
      setEntries(data || []);
    } catch { toast.error('Data load nahi hua'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validItems = formData.foodItems.filter(item => item.name.trim() !== '');
    if (validItems.length === 0) {
      toast.error('Kam se kam ek food item add karo!');
      return;
    }

    const sanitizedItems = validItems.map(item => ({
      name: item.name.trim(),
      quantity: parseFloat(item.quantity) || 0,
      unit: item.unit || 'g',
      calories: parseFloat(item.calories) || 0,
      protein: parseFloat(item.protein) || 0,
      carbs: parseFloat(item.carbs) || 0,
      fats: parseFloat(item.fats) || 0,
      fiber: parseFloat(item.fiber) || 0,
    }));

    try {
      await axios.post(`${API}/nutrition`, {
        mealType: formData.mealType,
        notes: formData.notes || '',
        waterIntake: parseFloat(formData.waterIntake) || 0,
        date: selectedDate,
        foodItems: sanitizedItems,
      });

      toast.success('Meal log ho gaya! 🍽️');
      resetForm();
      fetchEntries();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Kuch galat ho gaya');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API}/nutrition/${id}`);
      toast.success('Entry delete ho gayi');
      fetchEntries();
    } catch { toast.error('Delete nahi hua'); }
  };

  const addFoodItem = () => setFormData({
    ...formData,
    foodItems: [...formData.foodItems, { name: '', quantity: '', unit: 'g', calories: '', protein: '', carbs: '', fats: '' }],
  });

  const updateFoodItem = (i, field, value) => setFormData({
    ...formData,
    foodItems: formData.foodItems.map((item, idx) => idx === i ? { ...item, [field]: value } : item),
  });

  const removeFoodItem = (i) => setFormData({
    ...formData,
    foodItems: formData.foodItems.filter((_, idx) => idx !== i),
  });

  const resetForm = () => {
    setFormData({ mealType: 'breakfast', notes: '', waterIntake: '', foodItems: [{ name: '', quantity: '', unit: 'g', calories: '', protein: '', carbs: '', fats: '' }] });
    setShowForm(false);
  };

  const changeDate = (days) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  // ✅ SAFELY CALCULATE TOTALS (Number conversion + fallback)
  const totalCalories = entries.reduce((s, e) => s + (Number(e.totalCalories) || 0), 0);
  const totalProtein = entries.reduce((s, e) => s + (Number(e.totalProtein) || 0), 0);
  const totalCarbs = entries.reduce((s, e) => s + (Number(e.totalCarbs) || 0), 0);
  const totalFats = entries.reduce((s, e) => s + (Number(e.totalFats) || 0), 0);
  const totalWater = entries.reduce((s, e) => s + (Number(e.waterIntake) || 0), 0);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  return (
    <div style={{ 
      display: 'flex', flexDirection: 'column', gap: '28px', 
      maxWidth: '1200px', margin: '0 auto', padding: '20px',
      background: 'linear-gradient(180deg, #0f0f13 0%, #1a1a2e 100%)',
      minHeight: '100vh'
    }}>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            style={{
              width: '50px', height: '50px',
              background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
              borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 10px 30px rgba(59,130,246,0.4), inset 0 2px 4px rgba(255,255,255,0.2)',
            }}>
            <Apple size={26} color="#fff" />
          </motion.div>
          <div>
            <h1 style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: '900', color: '#fff', letterSpacing: '-0.5px', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
              Nutrition Tracker
            </h1>
            <p style={{ color: '#6b7280', fontSize: '14px', fontWeight: '500' }}> Take Healthy Food Intake Daily</p>
          </div>
        </div>

        {/* Date Nav + Add Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '14px', padding: '6px',
              boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
            }}>
            <motion.button
              whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }} whileTap={{ scale: 0.9 }}
              onClick={() => changeDate(-1)}
              style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <ChevronLeft size={18} />
            </motion.button>

            <div style={{ position: 'relative' }}>
              <input
                type="date"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
                style={{
                  background: 'none', border: 'none', color: '#fff',
                  fontSize: '14px', fontWeight: '700', outline: 'none',
                  cursor: 'pointer', padding: '4px 10px', width: '120px',
                  textAlign: 'center', fontFamily: 'inherit',
                }}
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }} whileTap={{ scale: 0.9 }}
              onClick={() => changeDate(1)}
              disabled={isToday}
              style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'none', border: 'none', color: isToday ? '#2d2d3a' : '#9ca3af', cursor: isToday ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <ChevronRight size={18} />
            </motion.button>
          </motion.div>

          <motion.button
            onClick={() => setShowForm(true)}
            whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(59,130,246,0.4)' }}
            whileTap={{ scale: 0.95 }}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              color: '#fff', fontWeight: '800', fontSize: '14px',
              borderRadius: '14px', border: 'none', cursor: 'pointer',
              boxShadow: '0 8px 20px rgba(59,130,246,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
            }}
          >
            <Plus size={18} strokeWidth={2.5} />
            Log Meal
          </motion.button>
        </div>
      </motion.div>

      {/* ── Daily Summary Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.1 }}
        style={{
          background: 'linear-gradient(135deg, rgba(30, 30, 40, 0.9), rgba(20, 20, 25, 0.9))',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '24px', padding: '28px',
          display: 'flex', gap: '28px', alignItems: 'center', flexWrap: 'wrap',
          boxShadow: '0 20px 50px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}
      >
        <div style={{ minWidth: '120px' }}>
          <p style={{ color: '#6b7280', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>
            {isToday ? '📅 Today' : '📅 Date'}
          </p>
          <p style={{ color: '#fff', fontWeight: '900', fontSize: '20px', letterSpacing: '0.5px' }}>
            {formatDate(selectedDate)}
          </p>
          <p style={{ color: '#4b5563', fontSize: '12px', marginTop: '4px' }}>
            {entries.length} meals logged
          </p>
        </div>

        <div style={{ width: '1px', height: '80px', background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.1), transparent)', flexShrink: 0 }} />

        <CalorieRing consumed={totalCalories} goal={2000} />

        <div style={{ width: '1px', height: '80px', background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.1), transparent)', flexShrink: 0 }} />

        <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <MacroBar label="Protein" value={totalProtein} max={150} color="#22c55e" icon="💪" />
          <MacroBar label="Carbs"   value={totalCarbs}   max={300} color="#3b82f6" icon="🌾" />
          <MacroBar label="Fats"    value={totalFats}    max={65}  color="#f59e0b" icon="🥑" />
        </div>

        <div style={{ textAlign: 'center', minWidth: '80px' }}>
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            style={{
              width: '60px', height: '60px', margin: '0 auto 10px',
              background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(59,130,246,0.05))',
              border: '1px solid rgba(59,130,246,0.3)',
              borderRadius: '18px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '28px',
              boxShadow: '0 10px 20px rgba(59,130,246,0.2), inset 0 2px 4px rgba(255,255,255,0.1)',
            }}
          >
            💧
          </motion.div>
          <p style={{ color: '#60a5fa', fontWeight: '900', fontSize: '18px', textShadow: '0 0 10px rgba(96,165,250,0.3)' }}>
            {totalWater}
          </p>
          <p style={{ color: '#6b7280', fontSize: '11px' }}>ml water</p>
        </div>
      </motion.div>

      {/* ── Meal Type Quick Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '14px' }}>
        {Object.entries(mealConfig).map(([type, cfg], i) => {
          const mealEntries = entries.filter(e => e.mealType === type);
          const mealCal = mealEntries.reduce((s, e) => s + (Number(e.totalCalories) || 0), 0);
          const hasData = mealEntries.length > 0;

          return (
            <motion.div
              key={type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.03, y: -5, boxShadow: `0 15px 30px ${cfg.color}20` }}
              onClick={() => { setFormData(f => ({ ...f, mealType: type })); setShowForm(true); }}
              style={{
                background: hasData ? `linear-gradient(135deg, ${cfg.bg}, rgba(0,0,0,0.2))` : 'rgba(255,255,255,0.03)',
                border: `1px solid ${hasData ? cfg.color + '40' : 'rgba(255,255,255,0.06)'}`,
                borderRadius: '18px', padding: '16px 14px',
                textAlign: 'center', cursor: 'pointer',
                boxShadow: hasData ? `0 8px 20px ${cfg.color}10` : '0 4px 10px rgba(0,0,0,0.2)',
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ fontSize: '26px', marginBottom: '8px', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}>{cfg.icon}</div>
              <p style={{ color: hasData ? cfg.color : '#9ca3af', fontWeight: '800', fontSize: '13px', marginBottom: '2px', letterSpacing: '0.3px' }}>
                {cfg.label}
              </p>
              <p style={{ color: hasData ? '#fff' : '#6b7280', fontSize: '12px', fontWeight: '700' }}>
                {hasData ? `${Math.round(mealCal)} kcal` : 'Log  +'}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* ── Modal ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={e => e.target === e.currentTarget && resetForm()}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(8px)',
              zIndex: 1000,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '20px', overflowY: 'auto',
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 50, rotateX: 5 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 80, damping: 20 }}
              style={{
                width: '100%', maxWidth: '700px',
                background: 'linear-gradient(145deg, #1a1a24, #12121a)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '28px',
                boxShadow: '0 50px 100px rgba(0,0,0,0.6), 0 0 40px rgba(59,130,246,0.1)',
                overflow: 'hidden', maxHeight: '90vh',
                display: 'flex', flexDirection: 'column',
              }}
            >
              {/* Modal Header */}
              <div style={{
                padding: '24px 28px', borderBottom: '1px solid rgba(255,255,255,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'linear-gradient(90deg, rgba(59,130,246,0.1), transparent)',
                flexShrink: 0,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ 
                    width: '42px', height: '42px', 
                    background: 'rgba(59,130,246,0.2)', 
                    border: '1px solid rgba(59,130,246,0.4)', 
                    borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                    fontSize: '20px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                  }}>
                    {mealConfig[formData.mealType]?.icon}
                  </div>
                  <div>
                    <h2 style={{ color: '#fff', fontWeight: '800', fontSize: '20px' }}>Log Meal</h2>
                    <p style={{ color: '#6b7280', fontSize: '12px', fontWeight: '500' }}>
                      {new Date(selectedDate).toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <motion.button
                  onClick={resetForm}
                  whileHover={{ scale: 1.1, background: 'rgba(255,255,255,0.1)' }}
                  whileTap={{ scale: 0.9 }}
                  style={{ width: '38px', height: '38px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#9ca3af' }}
                >
                  <X size={19} />
                </motion.button>
              </div>

              {/* Modal Body */}
              <div style={{ overflowY: 'auto', flex: 1, padding: '24px' }}>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                  <div>
                    <label style={{ color: '#9ca3af', fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      Meal Type
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                      {Object.entries(mealConfig).map(([type, cfg]) => (
                        <motion.button
                          key={type}
                          type="button"
                          onClick={() => setFormData(f => ({ ...f, mealType: type }))}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.97 }}
                          style={{
                            padding: '14px 8px', borderRadius: '16px', cursor: 'pointer',
                            background: formData.mealType === type ? `linear-gradient(135deg, ${cfg.color}30, ${cfg.color}10)` : 'rgba(255,255,255,0.03)',
                            border: `2px solid ${formData.mealType === type ? cfg.color : 'rgba(255,255,255,0.05)'}`,
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                            transition: 'all 0.2s',
                            boxShadow: formData.mealType === type ? `0 5px 15px ${cfg.color}30` : 'none',
                          }}
                        >
                          <span style={{ fontSize: '22px' }}>{cfg.icon}</span>
                          <span style={{
                            fontSize: '12px', fontWeight: '700',
                            color: formData.mealType === type ? '#fff' : '#9ca3af',
                          }}>
                            {cfg.label}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                      <label style={{ color: '#9ca3af', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        🥗 Food Items ({formData.foodItems.length})
                      </label>
                      <motion.button
                        type="button"
                        onClick={addFoodItem}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: '10px', color: '#60a5fa', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                      >
                        <Plus size={14} /> Add Item
                      </motion.button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto', paddingRight: '5px' }}>
                      {formData.foodItems.map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          style={{ 
                            background: 'linear-gradient(145deg, rgba(255,255,255,0.04), rgba(255,255,255,0.01))', 
                            border: '1px solid rgba(255,255,255,0.06)', 
                            borderRadius: '16px', padding: '16px',
                            boxShadow: '0 8px 20px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)'
                          }}
                        >
                          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'center' }}>
                            <div style={{ 
                              width: '26px', height: '26px', 
                              background: 'linear-gradient(135deg, #3b82f6, #2563eb)', 
                              borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                              flexShrink: 0, boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                            }}>
                              <span style={{ color: '#fff', fontSize: '11px', fontWeight: '900' }}>{i + 1}</span>
                            </div>
                            <input
                              value={item.name}
                              onChange={e => updateFoodItem(i, 'name', e.target.value)}
                              placeholder="Food name (e.g., Chicken Biryani)"
                              style={{ ...inputStyle, flex: 1 }}
                              onFocus={onFocus} onBlur={onBlur}
                            />
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={e => updateFoodItem(i, 'quantity', e.target.value)}
                                placeholder="Qty"
                                style={{ ...inputStyle, width: '70px', padding: '12px 10px', textAlign: 'center' }}
                                onFocus={onFocus} onBlur={onBlur}
                              />
                              <select
                                value={item.unit}
                                onChange={e => updateFoodItem(i, 'unit', e.target.value)}
                                style={{ ...inputStyle, width: '70px', padding: '12px 8px', cursor: 'pointer', appearance: 'none', textAlign: 'center' }}
                                onFocus={onFocus} onBlur={onBlur}
                              >
                                {['g', 'ml', 'cup', 'tbsp', 'piece'].map(u => (
                                  <option key={u} value={u}>{u}</option>
                                ))}
                              </select>
                            </div>
                            {formData.foodItems.length > 1 && (
                              <motion.button
                                type="button"
                                onClick={() => removeFoodItem(i)}
                                whileHover={{ scale: 1.1, background: 'rgba(239,68,68,0.2)' }}
                                whileTap={{ scale: 0.9 }}
                                style={{ width: '32px', height: '32px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#ef4444', flexShrink: 0 }}
                              >
                                <X size={14} />
                              </motion.button>
                            )}
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                            {[
                              { field: 'calories', label: '🔥 Cal', color: '#f59e0b' },
                              { field: 'protein',  label: '💪 Pro', color: '#22c55e' },
                              { field: 'carbs',    label: '🌾 Carb', color: '#3b82f6' },
                              { field: 'fats',     label: '🥑 Fat', color: '#a855f7' },
                            ].map(({ field, label, color }) => (
                              <div key={field}>
                                <p style={{ color: '#6b7280', fontSize: '10px', fontWeight: '600', marginBottom: '6px', textAlign: 'center' }}>{label}</p>
                                <input
                                  type="number"
                                  value={item[field]}
                                  onChange={e => updateFoodItem(i, field, e.target.value)}
                                  placeholder="0"
                                  style={{ ...inputStyle, textAlign: 'center', fontSize: '13px', padding: '10px 4px' }}
                                  onFocus={e => { e.target.style.borderColor = color; e.target.style.boxShadow = `0 0 0 3px ${color}30`; }}
                                  onBlur={onBlur}
                                />
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ color: '#9ca3af', fontSize: '12px', fontWeight: '700', display: 'block', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                      💧 Water Intake (ml)
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Droplets size={18} color="#3b82f6" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input
                        type="number"
                        value={formData.waterIntake}
                        onChange={e => setFormData({ ...formData, waterIntake: e.target.value })}
                        placeholder="500"
                        style={{ ...inputStyle, paddingLeft: '44px', height: '46px' }}
                        onFocus={onFocus} onBlur={onBlur}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px', paddingTop: '10px' }}>
                    <button
                      type="button"
                      onClick={resetForm}
                      style={{ flex: 1, padding: '14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#9ca3af', borderRadius: '14px', cursor: 'pointer', fontSize: '15px', fontWeight: '700', fontFamily: 'inherit', transition: 'all 0.2s' }}
                      onMouseEnter={e => { e.target.style.color = '#fff'; e.target.style.background = 'rgba(255,255,255,0.1)'; }}
                      onMouseLeave={e => { e.target.style.color = '#9ca3af'; e.target.style.background = 'rgba(255,255,255,0.05)'; }}
                    >
                      Cancel
                    </button>
                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02, boxShadow: '0 10px 30px rgba(59,130,246,0.4)' }}
                      whileTap={{ scale: 0.98 }}
                      style={{ flex: 2, padding: '14px', background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: '#fff', fontWeight: '900', fontSize: '16px', borderRadius: '14px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 8px 20px rgba(59,130,246,0.3)' }}
                    >
                      🍽️ Log Meal
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Meal Entries ── */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '60px', gap: '16px' }}>
          <div style={{ 
            width: '45px', height: '45px', 
            border: '3px solid rgba(59,130,246,0.2)', 
            borderTopColor: '#3b82f6', 
            borderRadius: '50%', 
            animation: 'spin 1s linear infinite',
            boxShadow: '0 0 15px rgba(59,130,246,0.3)'
          }} />
          <p style={{ color: '#6b7280', fontWeight: '500' }}>Meals load ho rahe hain...</p>
        </div>
      ) : entries.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: 'center', padding: '100px 20px', background: 'linear-gradient(145deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '24px' }}
        >
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{ fontSize: '72px', marginBottom: '20px', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.3))' }}
          >
            🥗
          </motion.div>
          <h3 style={{ color: '#e5e7eb', fontWeight: '800', fontSize: '22px', marginBottom: '10px' }}>
            {isToday ? 'No Meal Logged In Today' : 'No Meal This Day'}
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '30px', fontSize: '15px' }}>
            {isToday ? 'Log Your First Meal !' : 'Try Different Date'}
          </p>
          {isToday && (
            <motion.button
              onClick={() => setShowForm(true)}
              whileHover={{ scale: 1.05, boxShadow: '0 10px 25px rgba(59,130,246,0.3)' }}
              whileTap={{ scale: 0.95 }}
              style={{ padding: '14px 32px', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: '#fff', fontWeight: '800', borderRadius: '14px', border: 'none', cursor: 'pointer', fontSize: '16px', boxShadow: '0 8px 20px rgba(59,130,246,0.3)' }}
            >
              + Log First Meal
            </motion.button>
          )}
        </motion.div>
      ) : (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <p style={{ color: '#6b7280', fontSize: '14px', fontWeight: '500' }}>
              <span style={{ color: '#3b82f6', fontWeight: '800' }}>{entries.length}</span> meal{entries.length !== 1 ? 's' : ''} logged
            </p>
            <p style={{ color: '#6b7280', fontSize: '13px', fontWeight: '500' }}>
              Total: <span style={{ color: '#f59e0b', fontWeight: '800' }}>{Math.round(totalCalories)} kcal</span>
            </p>
          </div>

          <motion.div
            layout
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '24px' }}
          >
            <AnimatePresence>
              {entries.map((entry, i) => (
                <MealCard key={entry._id} entry={entry} onDelete={handleDelete} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        </>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.6); cursor: pointer; opacity: 0.7; }
        input[type="date"]::-webkit-calendar-picker-indicator:hover { opacity: 1; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(59,130,246,0.3); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(59,130,246,0.5); }
      `}</style>
    </div>
  );
};

export default NutritionTracker;