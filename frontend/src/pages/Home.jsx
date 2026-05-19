import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useRef } from 'react';
import {
  Activity, Zap, Target, TrendingUp,
  Shield, Smartphone, ChevronDown,
  Dumbbell, Apple, BarChart2, Star
} from 'lucide-react';

const features = [
  { icon: Dumbbell, title: 'Workout Tracking', desc: 'Custom routines banao - sets, reps, weights sab track karo real-time mein', color: '#22c55e', glow: 'rgba(34,197,94,0.15)' },
  { icon: Apple, title: 'Nutrition Logging', desc: 'Daily meals, calories, macros aur water intake log karo easily', color: '#3b82f6', glow: 'rgba(59,130,246,0.15)' },
  { icon: TrendingUp, title: 'Progress Analytics', desc: 'Beautiful charts se apni fitness journey visualize karo', color: '#a855f7', glow: 'rgba(168,85,247,0.15)' },
  { icon: BarChart2, title: 'Smart Dashboard', desc: 'Saari fitness info ek personalized dashboard pe dekho', color: '#f59e0b', glow: 'rgba(245,158,11,0.15)' },
  { icon: Shield, title: 'Secure & Private', desc: 'JWT auth + bcrypt encryption se data 100% secure', color: '#ef4444', glow: 'rgba(239,68,68,0.15)' },
  { icon: Smartphone, title: 'Mobile Friendly', desc: 'Har device pe perfectly responsive design', color: '#06b6d4', glow: 'rgba(6,182,212,0.15)' },
];

const stats = [
  { value: '10K+', label: 'Active Users', icon: '👥' },
  { value: '500K+', label: 'Workouts', icon: '💪' },
  { value: '1M+', label: 'Meals Tracked', icon: '🥗' },
  { value: '99.9%', label: 'Uptime', icon: '⚡' },
];

const steps = [
  { num: '01', title: 'Register Karo', desc: 'Free account banao, profile aur goals set karo', color: '#22c55e' },
  { num: '02', title: 'Track Karo', desc: 'Workouts log karo, meals record karo daily', color: '#3b82f6' },
  { num: '03', title: 'Achieve Karo', desc: 'Analytics dekho, improve karo, goals achieve karo', color: '#a855f7' },
];

const FloatingOrb = ({ style, animate }) => (
  <motion.div animate={animate} transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }} style={style} />
);

const Home = () => {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.5], [0, -80]);

  return (
    <div style={{ minHeight: '100vh', background: '#070711', overflowX: 'hidden' }}>

      {/* ═══════════════ HERO ═══════════════ */}
      <section ref={heroRef} style={{ minHeight: '100vh', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>

        {/* Background Orbs */}
        <FloatingOrb
          style={{ position: 'absolute', width: '700px', height: '700px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,197,94,0.08) 0%, transparent 65%)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none' }}
          animate={{ scale: [1, 1.15, 1] }}
        />
        <FloatingOrb
          style={{ position: 'absolute', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 65%)', top: '10%', right: '10%', pointerEvents: 'none' }}
          animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -20, 0] }}
        />
        <FloatingOrb
          style={{ position: 'absolute', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 65%)', bottom: '15%', left: '8%', pointerEvents: 'none' }}
          animate={{ scale: [1, 1.25, 1], x: [0, -20, 0], y: [0, 25, 0] }}
        />

        {/* Grid Pattern */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }} />

        {/* Floating Particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            style={{
              position: 'absolute',
              width: i % 4 === 0 ? '6px' : '3px',
              height: i % 4 === 0 ? '6px' : '3px',
              borderRadius: '50%',
              background: i % 3 === 0 ? '#22c55e' : i % 3 === 1 ? '#3b82f6' : '#a855f7',
              left: `${5 + i * 4.5}%`,
              top: `${10 + (i % 8) * 12}%`,
              pointerEvents: 'none',
            }}
            animate={{ y: [0, -30, 0], opacity: [0.2, 0.7, 0.2] }}
            transition={{ duration: 3 + (i % 5), repeat: Infinity, delay: i * 0.3, ease: 'easeInOut' }}
          />
        ))}

        {/* Hero Content */}
        <motion.div
          style={{ position: 'relative', zIndex: 10, textAlign: 'center', maxWidth: '860px', padding: '0 24px', opacity: heroOpacity, y: heroY }}
        >
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '8px 20px', borderRadius: '50px',
              background: 'rgba(34,197,94,0.08)',
              border: '1px solid rgba(34,197,94,0.2)',
              color: '#22c55e', fontSize: '13px', fontWeight: '600',
              marginBottom: '28px', letterSpacing: '0.5px',
            }}>
              <Star size={13} fill="#22c55e" />
              Industry-Level Fitness Tracker
              <Star size={13} fill="#22c55e" />
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            style={{ fontSize: 'clamp(52px, 9vw, 100px)', fontWeight: '900', lineHeight: '1.05', marginBottom: '28px', letterSpacing: '-3px' }}
          >
            <span style={{ color: '#fff' }}>Fit</span>
            <span className="gradient-text">Track</span>
            <br />
            <span style={{
              fontSize: 'clamp(40px, 7vw, 80px)',
              background: 'linear-gradient(135deg, #fff 30%, rgba(255,255,255,0.4))',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              Pro 🏆
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            style={{ fontSize: 'clamp(16px, 2.2vw, 22px)', color: '#9ca3af', lineHeight: '1.7', maxWidth: '600px', margin: '0 auto 44px', fontWeight: '400' }}
          >
            Workouts track karo, nutrition monitor karo, progress analyze karo —{' '}
            <span style={{ color: '#22c55e', fontWeight: '600' }}>sab ek powerful platform mein</span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(34,197,94,0.5), 0 20px 40px rgba(0,0,0,0.4)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '16px 40px',
                  background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                  color: '#000', fontWeight: '800', fontSize: '17px',
                  borderRadius: '14px', border: 'none', cursor: 'pointer',
                  letterSpacing: '0.3px', display: 'flex', alignItems: 'center', gap: '8px',
                }}
              >
                🚀 Get Started Free
              </motion.button>
            </Link>
            <Link to="/login">
              <motion.button
                whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.06)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: '16px 40px',
                  background: 'rgba(255,255,255,0.03)',
                  color: '#e5e7eb', fontWeight: '600', fontSize: '17px',
                  borderRadius: '14px',
                  border: '1px solid rgba(255,255,255,0.12)',
                  cursor: 'pointer',
                }}
              >
                Login Karo
              </motion.button>
            </Link>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            style={{ display: 'flex', gap: '24px', justifyContent: 'center', marginTop: '48px', flexWrap: 'wrap' }}
          >
            {['🔒 100% Secure', '⚡ Fast & Reliable', '📱 Mobile Ready', '🆓 Free Forever'].map((badge, i) => (
              <span key={i} style={{ color: '#6b7280', fontSize: '13px', fontWeight: '500' }}>
                {badge}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          style={{ position: 'absolute', bottom: '36px', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
        >
          <span style={{ color: '#4b5563', fontSize: '12px', letterSpacing: '1px', textTransform: 'uppercase' }}>Scroll</span>
          <ChevronDown color="#22c55e" size={22} />
        </motion.div>
      </section>

      {/* ═══════════════ STATS ═══════════════ */}
      <section style={{ padding: '80px 24px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '24px' }}>
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="glass"
                style={{ padding: '28px 20px', textAlign: 'center' }}
              >
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>{stat.icon}</div>
                <div className="gradient-text" style={{ fontSize: '36px', fontWeight: '900', lineHeight: 1, marginBottom: '6px' }}>
                  {stat.value}
                </div>
                <div style={{ color: '#6b7280', fontSize: '14px' }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURES ═══════════════ */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: '64px' }}>
            <span style={{ color: '#22c55e', fontSize: '13px', fontWeight: '600', letterSpacing: '2px', textTransform: 'uppercase', display: 'block', marginBottom: '16px' }}>
              Features
            </span>
            <h2 style={{ fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: '900', color: '#fff', marginBottom: '16px', letterSpacing: '-1px' }}>
              Everything You <span className="gradient-text">Need</span>
            </h2>
            <p style={{ color: '#6b7280', fontSize: '18px', maxWidth: '500px', margin: '0 auto' }}>
              Complete fitness solution ek hi powerful app mein
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -8, boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 40px ${f.glow}` }}
                className="glass card-hover"
                style={{ padding: '32px', cursor: 'default' }}
              >
                <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: f.glow, border: `1px solid ${f.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                  <f.icon size={28} color={f.color} />
                </div>
                <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '20px', marginBottom: '10px' }}>{f.title}</h3>
                <p style={{ color: '#6b7280', lineHeight: '1.7', fontSize: '15px' }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section style={{ padding: '80px 24px', background: 'rgba(255,255,255,0.01)', borderTop: '1px solid rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto', textAlign: 'center' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ marginBottom: '60px' }}>
            <span style={{ color: '#3b82f6', fontSize: '13px', fontWeight: '600', letterSpacing: '2px', textTransform: 'uppercase', display: 'block', marginBottom: '16px' }}>How It Works</span>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: '900', color: '#fff', letterSpacing: '-1px' }}>
              3 Simple <span className="gradient-text">Steps</span>
            </h2>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', position: 'relative' }}>
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                whileHover={{ y: -6 }}
                className="glass"
                style={{ padding: '36px 28px', position: 'relative', overflow: 'hidden' }}
              >
                <div style={{ position: 'absolute', top: '16px', right: '20px', fontSize: '64px', fontWeight: '900', color: `${step.color}08`, lineHeight: 1 }}>
                  {step.num}
                </div>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: `${step.color}15`, border: `1px solid ${step.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                  <span style={{ fontSize: '20px', fontWeight: '900', color: step.color }}>{i + 1}</span>
                </div>
                <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '20px', marginBottom: '10px' }}>{step.title}</h3>
                <p style={{ color: '#6b7280', lineHeight: '1.7', fontSize: '15px' }}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA ═══════════════ */}
      <section style={{ padding: '100px 24px', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
          <div style={{ maxWidth: '700px', margin: '0 auto', padding: '64px 48px', background: 'rgba(34,197,94,0.04)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: '28px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 0%, rgba(34,197,94,0.08) 0%, transparent 60%)', pointerEvents: 'none' }} />
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: '900', color: '#fff', marginBottom: '16px', letterSpacing: '-1px' }}>
              Ready Hai? 🏆
            </h2>
            <p style={{ color: '#9ca3af', marginBottom: '40px', fontSize: '18px', lineHeight: '1.6' }}>
              Aaj se hi apni fitness journey shuru karo — bilkul free!
            </p>
            <Link to="/register">
              <motion.button
                whileHover={{ scale: 1.06, boxShadow: '0 0 60px rgba(34,197,94,0.5), 0 25px 50px rgba(0,0,0,0.4)' }}
                whileTap={{ scale: 0.97 }}
                style={{ padding: '18px 52px', background: 'linear-gradient(135deg, #22c55e, #16a34a)', color: '#000', fontWeight: '800', fontSize: '19px', borderRadius: '16px', border: 'none', cursor: 'pointer' }}
              >
                Start Your Journey 🚀
              </motion.button>
            </Link>
            <p style={{ color: '#4b5563', marginTop: '20px', fontSize: '14px' }}>No credit card required • Free forever</p>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '32px 24px', borderTop: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <Activity size={18} color="#22c55e" />
          <span style={{ color: '#fff', fontWeight: '700', fontSize: '16px' }}>FitTrack Pro</span>
        </div>
        <p style={{ color: '#4b5563', fontSize: '13px' }}>© 2024 FitTrack Pro. Built with MERN Stack 💪</p>
      </footer>
    </div>
  );
};

export default Home;