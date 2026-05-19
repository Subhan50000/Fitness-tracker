import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Save, User, Target, Settings, Bell,
  Mail, CheckCircle, Edit3, Shield,
  Ruler, Camera, Upload, X, Trash2
} from 'lucide-react';

const fitnessGoals = [
  { value: 'weight_loss', label: 'Weight Loss',    icon: '🔥', desc: 'Reduce Body Fat',          color: '#ef4444', bg: 'rgba(239,68,68,0.08)'  },
  { value: 'muscle_gain', label: 'Muscle Gain',    icon: '💪', desc: 'Build Strength & Mass',     color: '#22c55e', bg: 'rgba(34,197,94,0.08)'  },
  { value: 'endurance',   label: 'Endurance',      icon: '🏃', desc: 'Improve Your Stamina',      color: '#3b82f6', bg: 'rgba(59,130,246,0.08)' },
  { value: 'flexibility', label: 'Flexibility',    icon: '🧘', desc: 'Increase Body Flexibility',  color: '#a855f7', bg: 'rgba(168,85,247,0.08)' },
  { value: 'general',     label: 'General Fitness',icon: '⚡', desc: 'Improve Overall Health',     color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
];

/* ─── shared styles ─── */
const card = {
  background: 'rgba(255,255,255,0.025)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '22px',
  padding: '26px',
};

const inp = {
  width: '100%',
  background: 'rgba(255,255,255,0.05)',
  border: '1.5px solid rgba(255,255,255,0.09)',
  borderRadius: '12px',
  padding: '12px 14px',
  color: '#fff',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  transition: 'all 0.2s',
};

const focusStyle = (col = '#22c55e') => (e) => {
  e.target.style.borderColor = col;
  e.target.style.background  = `${col}10`;
  e.target.style.boxShadow   = `0 0 0 3px ${col}18`;
};
const blurStyle = (e) => {
  e.target.style.borderColor = 'rgba(255,255,255,0.09)';
  e.target.style.background  = 'rgba(255,255,255,0.05)';
  e.target.style.boxShadow   = 'none';
};

/* ─── BMI Bar ─── */
const BMI = ({ w, h }) => {
  if (!w || !h) return null;
  const bmi = (w / (h / 100) ** 2).toFixed(1);
  const cfg =
    bmi < 18.5 ? { label: 'Underweight', color: '#3b82f6', pct: 18 }
  : bmi < 25   ? { label: 'Normal ✓',    color: '#22c55e', pct: 42 }
  : bmi < 30   ? { label: 'Overweight',  color: '#f59e0b', pct: 68 }
  :               { label: 'Obese',       color: '#ef4444', pct: 88 };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1,  y: 0 }}
      style={{
        marginTop: '20px', padding: '16px 18px',
        background: `${cfg.color}10`,
        border: `1px solid ${cfg.color}28`,
        borderRadius: '14px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div>
          <p style={{ color: '#6b7280', fontSize: '11px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.8px' }}>BMI Index</p>
          <p style={{ color: cfg.color, fontSize: '28px', fontWeight: '900', lineHeight: 1 }}>{bmi}</p>
        </div>
        <span style={{ padding: '5px 14px', borderRadius: '50px', fontSize: '12px', fontWeight: '700', background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.color}35` }}>
          {cfg.label}
        </span>
      </div>
      <div style={{ height: '5px', background: 'rgba(255,255,255,0.07)', borderRadius: '5px', overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${cfg.pct}%` }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          style={{ height: '100%', background: `linear-gradient(90deg,${cfg.color},${cfg.color}70)`, borderRadius: '5px', boxShadow: `0 0 8px ${cfg.color}60` }}
        />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
        {[
          { label: 'Thin',   color: '#3b82f6' },
          { label: 'Normal', color: '#22c55e' },
          { label: 'Over',   color: '#f59e0b' },
          { label: 'Obese',  color: '#ef4444' },
        ].map(r => (
          <span key={r.label} style={{ fontSize: '9px', color: r.color, fontWeight: '600' }}>{r.label}</span>
        ))}
      </div>
    </motion.div>
  );
};

/* ─── Toggle Switch ─── */
const Toggle = ({ on, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    style={{
      width: '46px', height: '25px', borderRadius: '50px', border: 'none',
      background: on ? '#22c55e' : 'rgba(255,255,255,0.12)',
      cursor: 'pointer', position: 'relative', transition: 'background 0.3s', flexShrink: 0,
    }}
  >
    <motion.div
      animate={{ left: on ? '23px' : '3px' }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      style={{ width: '19px', height: '19px', borderRadius: '50%', background: '#fff', position: 'absolute', top: '3px', boxShadow: '0 2px 5px rgba(0,0,0,0.3)' }}
    />
  </button>
);

/* ─── Delete Confirm Modal ─── */
const DeleteModal = ({ onClose, onConfirm, loading }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={() => !loading && onClose()}
    style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.88)',
      backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }}
  >
    <motion.div
      initial={{ scale: 0.8, opacity: 0, y: 30 }}
      animate={{ scale: 1,   opacity: 1, y: 0  }}
      exit   ={{ scale: 0.8, opacity: 0, y: 30 }}
      onClick={e => e.stopPropagation()}
      style={{
        background: 'rgba(12,12,22,0.98)',
        border: '1px solid rgba(239,68,68,0.2)',
        borderRadius: '24px',
        padding: '32px',
        maxWidth: '380px',
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 30px 80px rgba(239,68,68,0.15)',
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        style={{
          width: '70px', height: '70px', borderRadius: '20px',
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
        }}
      >
        <Trash2 size={30} color="#ef4444" />
      </motion.div>

      <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: '800', marginBottom: '8px' }}>
        Remove Profile Photo?
      </h3>
      <p style={{ color: '#6b7280', fontSize: '13px', lineHeight: '1.6', marginBottom: '26px' }}>
        Your profile photo will be permanently removed.<br />
        Your initials will be shown instead.
      </p>

      <div style={{ display: 'flex', gap: '10px' }}>
        <motion.button
          whileHover={{ scale: loading ? 1 : 1.03 }}
          whileTap={{ scale: loading ? 1 : 0.97 }}
          onClick={onClose}
          disabled={loading}
          style={{
            flex: 1, padding: '13px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '13px', color: '#9ca3af',
            fontWeight: '600', fontSize: '14px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            transition: 'all 0.2s',
            opacity: loading ? 0.5 : 1,
          }}
        >
          Cancel
        </motion.button>
        <motion.button
          whileHover={{ scale: loading ? 1 : 1.03, boxShadow: loading ? 'none' : '0 8px 25px rgba(239,68,68,0.35)' }}
          whileTap={{ scale: loading ? 1 : 0.97 }}
          onClick={onConfirm}
          disabled={loading}
          style={{
            flex: 1, padding: '13px',
            background: 'linear-gradient(135deg,#ef4444,#dc2626)',
            border: 'none', borderRadius: '13px',
            color: '#fff', fontWeight: '800',
            fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '7px',
            opacity: loading ? 0.75 : 1,
            transition: 'all 0.2s',
          }}
        >
          {loading ? (
            <>
              <div style={{ width: '15px', height: '15px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Removing...
            </>
          ) : (
            <><Trash2 size={15} /> Yes, Remove</>
          )}
        </motion.button>
      </div>
    </motion.div>
  </motion.div>
);

/* ─── Image Preview Modal ─── */
const PreviewModal = ({ img, onClose, onConfirm, loading }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={() => !loading && onClose()}
    style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.88)',
      backdropFilter: 'blur(10px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }}
  >
    <motion.div
      initial={{ scale: 0.85, opacity: 0, y: 20 }}
      animate={{ scale: 1,    opacity: 1, y: 0  }}
      exit   ={{ scale: 0.85, opacity: 0, y: 20 }}
      onClick={e => e.stopPropagation()}
      style={{
        background: 'rgba(12,12,22,0.98)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '24px',
        padding: '32px',
        maxWidth: '400px',
        width: '100%',
        textAlign: 'center',
        position: 'relative',
        boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
      }}
    >
      <button
        onClick={onClose}
        disabled={loading}
        style={{
          position: 'absolute', top: '16px', right: '16px',
          background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '9px', padding: '7px', cursor: loading ? 'not-allowed' : 'pointer',
          color: '#9ca3af', display: 'flex', transition: 'all 0.2s',
          opacity: loading ? 0.5 : 1,
        }}
      >
        <X size={15} />
      </button>

      <p style={{ color: '#9ca3af', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: '22px' }}>
        Preview Photo
      </p>

      <motion.div
        whileHover={{ scale: 1.02 }}
        style={{
          width: '150px', height: '150px',
          borderRadius: '32px',
          margin: '0 auto 24px',
          overflow: 'hidden',
          border: '3px solid rgba(34,197,94,0.4)',
          boxShadow: '0 20px 60px rgba(34,197,94,0.2)',
        }}
      >
        <img src={img} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </motion.div>

      <p style={{ color: '#fff', fontSize: '16px', fontWeight: '800', marginBottom: '6px' }}>
        Use this photo?
      </p>
      <p style={{ color: '#6b7280', fontSize: '12px', marginBottom: '26px', lineHeight: '1.6' }}>
        This will be set as your profile picture.<br />Click confirm to apply.
      </p>

      <div style={{ display: 'flex', gap: '10px' }}>
        <motion.button
          whileHover={{ scale: loading ? 1 : 1.03 }}
          whileTap={{ scale: loading ? 1 : 0.97 }}
          onClick={onClose}
          disabled={loading}
          style={{
            flex: 1, padding: '13px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '13px', color: '#9ca3af',
            fontWeight: '600', fontSize: '14px',
            cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            opacity: loading ? 0.5 : 1,
          }}
        >
          Cancel
        </motion.button>
        <motion.button
          whileHover={{ scale: loading ? 1 : 1.03, boxShadow: loading ? 'none' : '0 8px 25px rgba(34,197,94,0.35)' }}
          whileTap={{ scale: loading ? 1 : 0.97 }}
          onClick={onConfirm}
          disabled={loading}
          style={{
            flex: 1, padding: '13px',
            background: 'linear-gradient(135deg,#22c55e,#16a34a)',
            border: 'none', borderRadius: '13px',
            color: '#000', fontWeight: '800',
            fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit',
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '7px',
            opacity: loading ? 0.75 : 1,
          }}
        >
          {loading ? (
            <>
              <div style={{ width: '15px', height: '15px', border: '2px solid rgba(0,0,0,0.25)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              Saving...
            </>
          ) : (
            <><CheckCircle size={16} /> Confirm</>
          )}
        </motion.button>
      </div>
    </motion.div>
  </motion.div>
);

/* ════════════════════════════════════════════════ MAIN ═══ */
const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [loading,      setLoading]      = useState(false);
  const [saved,        setSaved]        = useState(false);
  const [photoLoading, setPhotoLoading] = useState(false); // ← alag loader sirf photo ke liye

  /* ── Photo States ── */
  const fileInputRef                  = useRef(null);
  const [profilePic, setProfilePic]   = useState(user?.profilePicture || null);
  const [previewImg,  setPreviewImg]  = useState(null);
  const [showDelete,  setShowDelete]  = useState(false);
  const [avatarHover, setAvatarHover] = useState(false);

  /* ── Form State ── */
  const [fd, setFd] = useState({
    name        : user?.name        || '',
    age         : user?.age         || '',
    weight      : user?.weight      || '',
    height      : user?.height      || '',
    fitnessGoal : user?.fitnessGoal || 'general',
    preferences : {
      notifications : user?.preferences?.notifications ?? true,
      units         : user?.preferences?.units          || 'metric',
    },
  });

  const set  = (k, v) => setFd(p => ({ ...p, [k]: v }));
  const setP = (k, v) => setFd(p => ({ ...p, preferences: { ...p.preferences, [k]: v } }));

  /* ── File Handlers ── */
  const handleFileClick = () => fileInputRef.current?.click();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)) {
      toast.error('Only JPG, PNG, WebP or GIF allowed!');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be less than 5MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => setPreviewImg(ev.target.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  /* ── FIX: DB mein save hoga ── */
  const confirmPhoto = async () => {
    setPhotoLoading(true);
    try {
      await updateProfile({ ...fd, profilePicture: previewImg });
      setProfilePic(previewImg);
      setPreviewImg(null);
      toast.success('Profile photo updated! 📸');
    } catch {
      toast.error('Failed to update photo');
    } finally {
      setPhotoLoading(false);
    }
  };

  /* ── FIX: DB mein null save hoga ── */
  const confirmDelete = async () => {
    setPhotoLoading(true);
    try {
      await updateProfile({ ...fd, profilePicture: null });
      setProfilePic(null);
      setShowDelete(false);
      toast.success('Profile photo removed!');
    } catch {
      toast.error('Failed to remove photo');
    } finally {
      setPhotoLoading(false);
    }
  };

  /* ── Submit ── */
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile({ ...fd, profilePicture: profilePic });
      setSaved(true);
      toast.success('Profile updated successfully! ✅');
      setTimeout(() => setSaved(false), 3000);
    } catch { toast.error('Failed to update profile'); }
    finally  { setLoading(false); }
  };

  const goal = fitnessGoals.find(g => g.value === fd.fitnessGoal) || fitnessGoals[4];

  /* ════════════════════ RENDER ════════════════════ */
  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>

      {/* ── Modals ── */}
      <AnimatePresence>
        {previewImg && <PreviewModal img={previewImg} loading={photoLoading} onClose={() => setPreviewImg(null)} onConfirm={confirmPhoto} />}
        {showDelete && <DeleteModal loading={photoLoading} onClose={() => setShowDelete(false)} onConfirm={confirmDelete} />}
      </AnimatePresence>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {/* ── Page Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -18 }}
        animate={{ opacity: 1,  y:  0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '14px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '46px', height: '46px', background: 'linear-gradient(135deg,#22c55e,#16a34a)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(34,197,94,0.3)' }}>
            <User size={22} color="#000" />
          </div>
          <div>
            <h1 style={{ fontSize: 'clamp(22px,4vw,30px)', fontWeight: '900', color: '#fff', letterSpacing: '-0.5px' }}>Profile Settings</h1>
            <p style={{ color: '#6b7280', fontSize: '14px' }}>Manage your personal profile</p>
          </div>
        </div>

        <AnimatePresence>
          {saved && (
            <motion.div
              initial={{ opacity: 0, scale: 0.85, x: 16 }}
              animate={{ opacity: 1,  scale: 1,    x: 0  }}
              exit   ={{ opacity: 0,  scale: 0.85, x: 16 }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: '12px', color: '#22c55e', fontWeight: '600', fontSize: '14px' }}
            >
              <CheckCircle size={16} /> Saved!
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <form onSubmit={submit}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px,1fr))', gap: '20px', alignItems: 'start' }}>

          {/* ════════ LEFT COLUMN ════════ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {/* ── Avatar Card ── */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1,  x:  0 }}
              style={{ ...card, textAlign: 'center', position: 'relative', overflow: 'hidden' }}
            >
              {/* BG Glow */}
              <div style={{ position: 'absolute', top: '-50px', left: '50%', transform: 'translateX(-50%)', width: '220px', height: '220px', borderRadius: '50%', background: `radial-gradient(circle,${goal.color}14 0%,transparent 70%)`, pointerEvents: 'none' }} />

              {/* Avatar */}
              <div style={{ position: 'relative', display: 'inline-block', marginBottom: '6px' }}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  onHoverStart={() => setAvatarHover(true)}
                  onHoverEnd={() => setAvatarHover(false)}
                  onClick={handleFileClick}
                  style={{
                    width: '100px', height: '100px',
                    background: profilePic ? 'transparent' : `linear-gradient(135deg,${goal.color},${goal.color}80)`,
                    borderRadius: '28px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto',
                    boxShadow: `0 16px 40px ${goal.color}35`,
                    border: `2.5px solid ${goal.color}40`,
                    cursor: 'pointer',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  {profilePic ? (
                    <img src={profilePic} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span style={{ fontSize: '42px', fontWeight: '900', color: '#000' }}>
                      {user?.name?.[0]?.toUpperCase() || '?'}
                    </span>
                  )}

                  {/* Hover Overlay */}
                  <AnimatePresence>
                    {avatarHover && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                          position: 'absolute', inset: 0,
                          background: 'rgba(0,0,0,0.65)',
                          display: 'flex', flexDirection: 'column',
                          alignItems: 'center', justifyContent: 'center', gap: '5px',
                        }}
                      >
                        <Camera size={24} color="#fff" />
                        <span style={{ color: '#fff', fontSize: '9px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                          Change Photo
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Edit Badge */}
                <motion.div
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleFileClick}
                  style={{
                    position: 'absolute', bottom: '-4px', right: '-4px',
                    width: '28px', height: '28px',
                    background: '#22c55e', borderRadius: '9px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '2.5px solid #070711', cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(34,197,94,0.4)',
                  }}
                >
                  <Edit3 size={13} color="#000" />
                </motion.div>
              </div>

              {/* Upload hint */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                onClick={handleFileClick}
                style={{
                  color: '#4b5563', fontSize: '11px',
                  marginBottom: '14px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center', gap: '5px',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#22c55e'}
                onMouseLeave={e => e.currentTarget.style.color = '#4b5563'}
              >
                <Upload size={11} /> Click to upload photo
              </motion.p>

              <h2 style={{ color: '#fff', fontSize: '20px', fontWeight: '800', marginBottom: '4px' }}>{user?.name || 'Your Name'}</h2>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '16px' }}>
                <Mail size={13} color="#4b5563" />
                <p style={{ color: '#6b7280', fontSize: '13px' }}>{user?.email}</p>
              </div>

              {/* Goal Badge */}
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '7px 16px', borderRadius: '50px', background: goal.bg, border: `1px solid ${goal.color}30`, color: goal.color, fontWeight: '700', fontSize: '13px' }}>
                {goal.icon} {goal.label}
              </div>

              {/* Stat Pills */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginTop: '18px' }}>
                {[
                  { icon: '⚖️', label: 'Weight', val: fd.weight ? `${fd.weight}kg` : '—', color: '#22c55e' },
                  { icon: '📏', label: 'Height', val: fd.height ? `${fd.height}cm` : '—', color: '#3b82f6' },
                  { icon: '🎂', label: 'Age',    val: fd.age    ? `${fd.age}y`    : '—', color: '#a855f7' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '12px', padding: '12px 6px' }}>
                    <div style={{ fontSize: '18px', marginBottom: '4px' }}>{s.icon}</div>
                    <p style={{ color: s.color, fontWeight: '800', fontSize: '14px', lineHeight: 1, marginBottom: '3px' }}>{s.val}</p>
                    <p style={{ color: '#4b5563', fontSize: '10px' }}>{s.label}</p>
                  </div>
                ))}
              </div>

              <BMI w={Number(fd.weight)} h={Number(fd.height)} />

              {/* ── Photo Action Buttons ── */}
              <AnimatePresence>
                {profilePic && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    style={{ display: 'flex', gap: '8px', marginTop: '14px' }}
                  >
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleFileClick}
                      style={{
                        flex: 1, padding: '10px',
                        background: 'rgba(34,197,94,0.08)',
                        border: '1px solid rgba(34,197,94,0.2)',
                        borderRadius: '12px', color: '#22c55e',
                        fontSize: '12px', fontWeight: '600',
                        cursor: 'pointer', fontFamily: 'inherit',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: '6px',
                        transition: 'all 0.2s',
                      }}
                    >
                      <Camera size={13} /> Change
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03, boxShadow: '0 4px 16px rgba(239,68,68,0.25)' }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setShowDelete(true)}
                      style={{
                        flex: 1, padding: '10px',
                        background: 'rgba(239,68,68,0.08)',
                        border: '1px solid rgba(239,68,68,0.22)',
                        borderRadius: '12px', color: '#ef4444',
                        fontSize: '12px', fontWeight: '600',
                        cursor: 'pointer', fontFamily: 'inherit',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: '6px',
                        transition: 'all 0.2s',
                      }}
                    >
                      <Trash2 size={13} /> Delete
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* ── Preferences Card ── */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1,  x:  0 }}
              transition={{ delay: 0.08 }}
              style={card}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Settings size={15} color="#a855f7" />
                </div>
                <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '15px' }}>Preferences</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>

                {/* Notifications */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 15px', background: fd.preferences.notifications ? 'rgba(34,197,94,0.06)' : 'rgba(255,255,255,0.02)', border: `1px solid ${fd.preferences.notifications ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.06)'}`, borderRadius: '13px', transition: 'all 0.3s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Bell size={15} color={fd.preferences.notifications ? '#22c55e' : '#4b5563'} />
                    <div>
                      <p style={{ color: '#e5e7eb', fontSize: '13px', fontWeight: '500' }}>Notifications</p>
                      <p style={{ color: '#4b5563', fontSize: '11px' }}>Workout reminders & alerts</p>
                    </div>
                  </div>
                  <Toggle on={fd.preferences.notifications} onToggle={() => setP('notifications', !fd.preferences.notifications)} />
                </div>

                {/* Units */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 15px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '13px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Ruler size={15} color="#3b82f6" />
                    <div>
                      <p style={{ color: '#e5e7eb', fontSize: '13px', fontWeight: '500' }}>Measurement Units</p>
                      <p style={{ color: '#4b5563', fontSize: '11px' }}>Choose your preferred system</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    {['metric','imperial'].map(u => (
                      <button key={u} type="button" onClick={() => setP('units', u)}
                        style={{ padding: '5px 10px', borderRadius: '8px', cursor: 'pointer', fontSize: '11px', fontWeight: '600', transition: 'all 0.2s', background: fd.preferences.units === u ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', border: `1px solid ${fd.preferences.units === u ? 'rgba(59,130,246,0.38)' : 'rgba(255,255,255,0.08)'}`, color: fd.preferences.units === u ? '#3b82f6' : '#6b7280', fontFamily: 'inherit' }}
                      >
                        {u === 'metric' ? 'kg / cm' : 'lb / ft'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Security */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 15px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '13px' }}>
                  <Shield size={15} color="#f59e0b" />
                  <div style={{ flex: 1 }}>
                    <p style={{ color: '#e5e7eb', fontSize: '13px', fontWeight: '500' }}>Account Security</p>
                    <p style={{ color: '#4b5563', fontSize: '11px' }}>JWT authenticated · bcrypt encrypted</p>
                  </div>
                  <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '50px', background: 'rgba(34,197,94,0.1)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.2)', fontWeight: '600', whiteSpace: 'nowrap' }}>
                    Secure ✓
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* ════════ RIGHT COLUMN ════════ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {/* ── Personal Info Card ── */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1,  x:  0 }}
              style={card}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <User size={15} color="#22c55e" />
                </div>
                <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '15px' }}>Personal Information</h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

                {/* Name */}
                <div>
                  <label style={{ color: '#9ca3af', fontSize: '11px', fontWeight: '600', display: 'block', marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <User size={14} color="#4b5563" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      type="text"
                      value={fd.name}
                      onChange={e => set('name', e.target.value)}
                      style={{ ...inp, paddingLeft: '36px' }}
                      onFocus={focusStyle()} onBlur={blurStyle}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                {/* Email (readonly) */}
                <div>
                  <label style={{ color: '#9ca3af', fontSize: '11px', fontWeight: '600', display: 'block', marginBottom: '7px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={14} color="#4b5563" style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                    <input
                      type="email"
                      value={user?.email || ''}
                      readOnly
                      style={{ ...inp, paddingLeft: '36px', opacity: 0.45, cursor: 'not-allowed' }}
                    />
                  </div>
                  <p style={{ color: '#374151', fontSize: '10px', marginTop: '5px', marginLeft: '2px' }}>
                    Email cannot be changed
                  </p>
                </div>

                {/* Age / Weight / Height */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                  {[
                    { label: '🎂 Age',    key: 'age',    ph: '25',  sfx: 'years' },
                    { label: '⚖️ Weight', key: 'weight', ph: '70',  sfx: 'kg'    },
                    { label: '📏 Height', key: 'height', ph: '175', sfx: 'cm'    },
                  ].map(f => (
                    <div key={f.key}>
                      <label style={{ color: '#9ca3af', fontSize: '10px', fontWeight: '600', display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{f.label}</label>
                      <input
                        type="number"
                        value={fd[f.key]}
                        onChange={e => set(f.key, e.target.value)}
                        placeholder={f.ph}
                        style={{ ...inp, textAlign: 'center', fontWeight: '700', fontSize: '16px' }}
                        onFocus={focusStyle()} onBlur={blurStyle}
                      />
                      <p style={{ color: '#4b5563', fontSize: '10px', textAlign: 'center', marginTop: '3px' }}>{f.sfx}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* ── Fitness Goals Card ── */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1,  x:  0 }}
              transition={{ delay: 0.08 }}
              style={card}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Target size={15} color="#3b82f6" />
                </div>
                <div>
                  <h3 style={{ color: '#fff', fontWeight: '700', fontSize: '15px' }}>Fitness Goal</h3>
                  <p style={{ color: '#4b5563', fontSize: '11px' }}>Select your primary objective</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {fitnessGoals.map((g, i) => {
                  const active = fd.fitnessGoal === g.value;
                  return (
                    <motion.button
                      key={g.value}
                      type="button"
                      onClick={() => set('fitnessGoal', g.value)}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1,  x:  0 }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ scale: 1.018, x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '13px 15px', borderRadius: '14px', cursor: 'pointer',
                        background: active ? g.bg : 'rgba(255,255,255,0.02)',
                        border: `1.5px solid ${active ? g.color + '45' : 'rgba(255,255,255,0.07)'}`,
                        boxShadow: active ? `0 4px 18px ${g.color}14` : 'none',
                        transition: 'all 0.2s',
                        fontFamily: 'inherit',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ width: '40px', height: '40px', fontSize: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? `${g.color}18` : 'rgba(255,255,255,0.04)', borderRadius: '11px', border: `1px solid ${active ? g.color + '28' : 'rgba(255,255,255,0.07)'}`, flexShrink: 0 }}>
                          {g.icon}
                        </span>
                        <div style={{ textAlign: 'left' }}>
                          <p style={{ color: active ? g.color : '#e5e7eb', fontWeight: '700', fontSize: '14px', marginBottom: '1px' }}>{g.label}</p>
                          <p style={{ color: '#4b5563', fontSize: '11px' }}>{g.desc}</p>
                        </div>
                      </div>
                      <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: active ? g.color : 'transparent', border: `2px solid ${active ? g.color : 'rgba(255,255,255,0.15)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                        {active && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#000' }}
                          />
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* ── Save Button ── */}
            <motion.button
              type="submit"
              disabled={loading}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1,  y:  0 }}
              transition={{ delay: 0.15 }}
              whileHover={{ scale: loading ? 1 : 1.02, boxShadow: loading ? 'none' : '0 12px 40px rgba(34,197,94,0.35)' }}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              style={{
                width: '100%', padding: '16px',
                background: saved
                  ? 'linear-gradient(135deg,#16a34a,#15803d)'
                  : 'linear-gradient(135deg,#22c55e,#16a34a)',
                color: '#000', fontWeight: '800', fontSize: '16px',
                borderRadius: '16px', border: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: '10px', fontFamily: 'inherit',
                opacity: loading ? 0.75 : 1,
                transition: 'background 0.3s, opacity 0.2s',
                letterSpacing: '0.3px',
              }}
            >
              {loading ? (
                <>
                  <div style={{ width: '20px', height: '20px', border: '3px solid rgba(0,0,0,0.25)', borderTopColor: '#000', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  Saving Changes...
                </>
              ) : saved ? (
                <><CheckCircle size={20} /> Profile Saved Successfully!</>
              ) : (
                <><Save size={20} /> Save Profile Changes</>
              )}
            </motion.button>
          </div>
        </div>
      </form>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: #374151 !important; }
        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        input[type=number] { -moz-appearance: textfield; }
      `}</style>
    </div>
  );
};

export default Profile;