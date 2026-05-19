import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Activity, Flame, Apple, Dumbbell, TrendingUp, BarChart2, ArrowRight, CheckCircle, Clock } from 'lucide-react';

const API = 'http://localhost:5000/api';

const StatCard = ({ icon: Icon, title, value, subtitle, color, delay, suffix = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, type: 'spring', stiffness: 100 }}
    whileHover={{ y: -5, boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 30px ${color}20` }}
    className="glass"
    style={{ padding: '24px', cursor: 'default', position: 'relative', overflow: 'hidden' }}
  >
    <div style={{ position: 'absolute', top: 0, right: 0, width: '80px', height: '80px', background: `radial-gradient(circle, ${color}15 0%, transparent 70%)`, borderRadius: '0 20px 0 0' }} />
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
      <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${color}15`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={22} color={color} />
      </div>
      <span style={{ fontSize: '28px', fontWeight: '900', color, lineHeight: 1 }}>
        {value}{suffix}
      </span>
    </div>
    <h3 style={{ color: '#e5e7eb', fontWeight: '600', fontSize: '15px', marginBottom: '4px' }}>{title}</h3>
    <p style={{ color: '#4b5563', fontSize: '13px' }}>{subtitle}</p>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [recentWorkouts, setRecentWorkouts] = useState([]);
  const [recentNutrition, setRecentNutrition] = useState([]);
  const [stats, setStats] = useState({ totalWorkouts: 0, caloriesBurned: 0, todayCalories: 0, weekWorkouts: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [wRes, nRes] = await Promise.all([
        axios.get(`${API}/workouts?limit=5`),
        axios.get(`${API}/nutrition`),
      ]);
      const workouts = wRes.data.workouts || [];
      const nutrition = nRes.data || [];
      setRecentWorkouts(workouts.slice(0, 4));
      setRecentNutrition(nutrition.slice(0, 4));
      const today = new Date().toDateString();
      const todayNut = nutrition.filter(n => new Date(n.date).toDateString() === today);
      const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
      setStats({
        totalWorkouts: wRes.data.total || workouts.length,
        caloriesBurned: workouts.reduce((s, w) => s + (w.caloriesBurned || 0), 0),
        todayCalories: todayNut.reduce((s, n) => s + n.totalCalories, 0),
        weekWorkouts: workouts.filter(w => new Date(w.date) >= weekAgo).length,
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: '16px' }}>
      <div style={{ width: '48px', height: '48px', border: '3px solid rgba(34,197,94,0.2)', borderTopColor: '#22c55e', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <p style={{ color: '#6b7280', fontSize: '15px' }}>Loading dashboard...</p>
    </div>
  );

  const catColors = { strength: '#22c55e', cardio: '#f59e0b', flexibility: '#a855f7', sports: '#3b82f6', other: '#6b7280' };
  const mealColors = { breakfast: '#f59e0b', lunch: '#22c55e', dinner: '#3b82f6', snacks: '#a855f7' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ padding: '28px 32px', background: 'linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(59,130,246,0.05) 50%, rgba(168,85,247,0.05) 100%)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
          <div style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, #22c55e, #16a34a)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 8px 24px rgba(34,197,94,0.3)' }}>
            <span style={{ fontSize: '26px', fontWeight: '900', color: '#000' }}>
              {user?.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div>
            <h1 style={{ fontSize: 'clamp(20px, 3vw, 28px)', fontWeight: '900', color: '#fff', marginBottom: '4px' }}>
              Wassup, <span style={{ background: 'linear-gradient(135deg, #22c55e, #4ade80)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{user?.name}</span>! 💪
            </h1>
            <p style={{ color: '#9ca3af', fontSize: '14px' }}>
              Goal: <span style={{ color: '#22c55e', fontWeight: '600', textTransform: 'capitalize' }}>{user?.fitnessGoal?.replace('_', ' ')}</span> • Keep pushing, you're doing amazing!
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link to="/workouts">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ padding: '10px 20px', background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', borderRadius: '10px', color: '#22c55e', fontWeight: '600', fontSize: '14px', cursor: 'pointer' }}>
              + Workout
            </motion.button>
          </Link>
          <Link to="/nutrition">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{ padding: '10px 20px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: '10px', color: '#3b82f6', fontWeight: '600', fontSize: '14px', cursor: 'pointer' }}>
              + Meal
            </motion.button>
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <StatCard icon={Dumbbell} title="Total Workouts" value={stats.totalWorkouts} subtitle="All time" color="#22c55e" delay={0.05} />
        <StatCard icon={Flame} title="Calories Burned" value={stats.caloriesBurned} subtitle="Total burned" color="#f59e0b" delay={0.1} />
        <StatCard icon={Apple} title="Today's Intake" value={stats.todayCalories} subtitle="Calories consumed" color="#3b82f6" delay={0.15} suffix=" cal" />
        <StatCard icon={Activity} title="This Week" value={stats.weekWorkouts} subtitle="Workouts done" color="#a855f7" delay={0.2} />
      </div>

      {/* Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

        {/* Recent Workouts */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Dumbbell size={18} color="#22c55e" /> Recent Workouts
            </h2>
            <Link to="/workouts" style={{ color: '#22c55e', fontSize: '13px', fontWeight: '600', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          {recentWorkouts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <Dumbbell size={40} color="#1f2937" style={{ margin: '0 auto 12px' }} />
              <p style={{ color: '#4b5563', marginBottom: '12px' }}>Koi workout nahi mila</p>
              <Link to="/workouts" style={{ color: '#22c55e', fontSize: '14px', fontWeight: '600', textDecoration: 'none' }}>
                Pehla workout add karo →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentWorkouts.map((w, i) => (
                <motion.div key={w._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.08 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${catColors[w.category] || '#6b7280'}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Dumbbell size={16} color={catColors[w.category] || '#6b7280'} />
                    </div>
                    <div>
                      <p style={{ color: '#e5e7eb', fontWeight: '600', fontSize: '14px', marginBottom: '2px' }}>{w.title}</p>
                      <p style={{ color: '#6b7280', fontSize: '12px' }}>{w.category} • {w.exercises?.length || 0} exercises</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    {w.completed ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#22c55e', fontSize: '12px', fontWeight: '600' }}>
                        <CheckCircle size={13} /> Done
                      </span>
                    ) : (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#f59e0b', fontSize: '12px' }}>
                        <Clock size={13} /> Pending
                      </span>
                    )}
                    <p style={{ color: '#4b5563', fontSize: '11px', marginTop: '2px' }}>
                      {new Date(w.date).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent Nutrition */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Apple size={18} color="#3b82f6" /> Recent Meals
            </h2>
            <Link to="/nutrition" style={{ color: '#3b82f6', fontSize: '13px', fontWeight: '600', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <ArrowRight size={13} />
            </Link>
          </div>
          {recentNutrition.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <Apple size={40} color="#1f2937" style={{ margin: '0 auto 12px' }} />
              <p style={{ color: '#4b5563', marginBottom: '12px' }}>Koi meal log nahi hua</p>
              <Link to="/nutrition" style={{ color: '#3b82f6', fontSize: '14px', fontWeight: '600', textDecoration: 'none' }}>
                Pehla meal log karo →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentNutrition.map((n, i) => (
                <motion.div key={n._id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.08 }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: `${mealColors[n.mealType] || '#6b7280'}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Apple size={16} color={mealColors[n.mealType] || '#6b7280'} />
                    </div>
                    <div>
                      <p style={{ color: '#e5e7eb', fontWeight: '600', fontSize: '14px', marginBottom: '2px', textTransform: 'capitalize' }}>{n.mealType}</p>
                      <p style={{ color: '#6b7280', fontSize: '12px' }}>{n.foodItems?.length || 0} items</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ color: '#f59e0b', fontWeight: '700', fontSize: '15px' }}>{Math.round(n.totalCalories)}</p>
                    <p style={{ color: '#4b5563', fontSize: '11px' }}>kcal</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass" style={{ padding: '24px' }}>
        <h2 style={{ color: '#fff', fontWeight: '700', fontSize: '18px', marginBottom: '18px' }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
          {[
            { href: '/workouts', label: 'Log Workout', icon: Dumbbell, color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
            { href: '/nutrition', label: 'Log Meal', icon: Apple, color: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
            { href: '/progress', label: 'Track Progress', icon: TrendingUp, color: '#a855f7', bg: 'rgba(168,85,247,0.08)' },
            { href: '/analytics', label: 'Analytics', icon: BarChart2, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
          ].map((a, i) => (
            <Link key={i} to={a.href} style={{ textDecoration: 'none' }}>
              <motion.div
                whileHover={{ scale: 1.04, y: -4 }}
                whileTap={{ scale: 0.97 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', padding: '20px 12px', background: a.bg, border: `1px solid ${a.color}20`, borderRadius: '14px', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center' }}
              >
                <div style={{ width: '44px', height: '44px', background: `${a.color}15`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <a.icon size={22} color={a.color} />
                </div>
                <span style={{ color: '#e5e7eb', fontSize: '13px', fontWeight: '600' }}>{a.label}</span>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;