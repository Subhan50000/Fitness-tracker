import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { User, Mail, Lock, Activity, Target, Eye, EyeOff, ChevronRight, Check } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    weight: '',
    height: '',
    fitnessGoal: 'general',
  });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleNext = () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Saari fields fill karo');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords match nahi kar rahe');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('Password kam se kam 6 characters ka hona chahiye');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { confirmPassword, ...submitData } = formData;
      await register(submitData);
      toast.success('Account ban gaya! 🎉');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const goals = [
    { value: 'weight_loss', label: '🔥 Weight Loss', desc: 'Body fat reduce karo' },
    { value: 'muscle_gain', label: '💪 Muscle Gain', desc: 'Muscles build karo' },
    { value: 'endurance', label: '🏃 Endurance', desc: 'Stamina improve karo' },
    { value: 'flexibility', label: '🧘 Flexibility', desc: 'Body flexible banao' },
    { value: 'general', label: '⚡ General Fitness', desc: 'Overall health improve karo' },
  ];

  const inputBase = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1.5px solid rgba(255,255,255,0.08)',
    borderRadius: '12px',
    padding: '13px 14px 13px 44px',
    color: '#ffffff',
    fontSize: '15px',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'all 0.2s ease',
    fontFamily: 'inherit',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #0d1117 50%, #0a0a0f 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px 16px',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* ── Animated Background ── */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {/* Glow blobs */}
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(34,197,94,0.12) 0%, transparent 70%)',
            top: '-100px',
            left: '-100px',
          }}
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          style={{
            position: 'absolute',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)',
            bottom: '-80px',
            right: '-80px',
          }}
        />

        {/* Floating dots */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -25, 0],
              opacity: [0.15, 0.4, 0.15],
            }}
            transition={{
              duration: 3 + (i % 4),
              repeat: Infinity,
              delay: i * 0.4,
              ease: 'easeInOut',
            }}
            style={{
              position: 'absolute',
              width: i % 3 === 0 ? '8px' : '5px',
              height: i % 3 === 0 ? '8px' : '5px',
              borderRadius: '50%',
              background: i % 2 === 0 ? '#22c55e' : '#3b82f6',
              left: `${8 + i * 8}%`,
              top: `${15 + (i % 5) * 18}%`,
            }}
          />
        ))}
      </div>

      {/* ── Main Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{
          width: '100%',
          maxWidth: '480px',
          position: 'relative',
          zIndex: 10,
        }}
      >

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '64px',
              height: '64px',
              background: 'rgba(34,197,94,0.1)',
              border: '2px solid rgba(34,197,94,0.4)',
              borderRadius: '18px',
              marginBottom: '14px',
            }}
          >
            <Activity size={30} color="#22c55e" />
          </motion.div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: '900',
            background: 'linear-gradient(135deg, #22c55e, #3b82f6, #a855f7)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            letterSpacing: '-0.5px',
            display: 'block',
          }}>
            FitTrack Pro
          </h1>
          <p style={{ color: '#6b7280', marginTop: '6px', fontSize: '15px' }}>
            Apna fitness account banao — bilkul free! 🚀
          </p>
        </div>

        {/* Progress Steps */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
          {[
            { num: 1, label: 'Account Info' },
            { num: 2, label: 'Fitness Profile' },
          ].map((s, i) => (
            <div key={s.num} style={{ display: 'flex', alignItems: 'center', flex: i < 1 ? 'none' : 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: step > s.num
                    ? '#22c55e'
                    : step === s.num
                    ? 'rgba(34,197,94,0.15)'
                    : 'rgba(255,255,255,0.05)',
                  border: step >= s.num
                    ? '2px solid #22c55e'
                    : '2px solid rgba(255,255,255,0.1)',
                  transition: 'all 0.3s',
                  flexShrink: 0,
                }}>
                  {step > s.num ? (
                    <Check size={16} color="#000" strokeWidth={3} />
                  ) : (
                    <span style={{
                      fontSize: '13px',
                      fontWeight: '700',
                      color: step === s.num ? '#22c55e' : '#4b5563',
                    }}>
                      {s.num}
                    </span>
                  )}
                </div>
                <span style={{
                  fontSize: '13px',
                  fontWeight: step === s.num ? '600' : '400',
                  color: step === s.num ? '#22c55e' : '#4b5563',
                  whiteSpace: 'nowrap',
                }}>
                  {s.label}
                </span>
              </div>
              {i < 1 && (
                <div style={{
                  flex: 1,
                  height: '2px',
                  margin: '0 12px',
                  background: step > 1 ? '#22c55e' : 'rgba(255,255,255,0.08)',
                  borderRadius: '2px',
                  transition: 'background 0.4s',
                  minWidth: '40px',
                }} />
              )}
            </div>
          ))}
        </div>

        {/* Glass Card */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
        }}>

          <AnimatePresence mode="wait">

            {/* ── STEP 1 ── */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
              >
                <h2 style={{
                  color: '#fff',
                  fontSize: '22px',
                  fontWeight: '800',
                  marginBottom: '6px',
                }}>
                  Account banao
                </h2>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
                  Basic information fill karo
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* Name */}
                  <div>
                    <label style={{
                      color: '#9ca3af',
                      fontSize: '13px',
                      fontWeight: '500',
                      display: 'block',
                      marginBottom: '7px',
                    }}>
                      Full Name
                    </label>
                    <div style={{ position: 'relative' }}>
                      <User
                        size={17}
                        color="#4b5563"
                        style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Apna poora naam"
                        style={inputBase}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#22c55e';
                          e.target.style.background = 'rgba(34,197,94,0.05)';
                          e.target.style.boxShadow = '0 0 0 3px rgba(34,197,94,0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                          e.target.style.background = 'rgba(255,255,255,0.04)';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label style={{
                      color: '#9ca3af',
                      fontSize: '13px',
                      fontWeight: '500',
                      display: 'block',
                      marginBottom: '7px',
                    }}>
                      Email Address
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail
                        size={17}
                        color="#4b5563"
                        style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="email@example.com"
                        style={inputBase}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#22c55e';
                          e.target.style.background = 'rgba(34,197,94,0.05)';
                          e.target.style.boxShadow = '0 0 0 3px rgba(34,197,94,0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                          e.target.style.background = 'rgba(255,255,255,0.04)';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label style={{
                      color: '#9ca3af',
                      fontSize: '13px',
                      fontWeight: '500',
                      display: 'block',
                      marginBottom: '7px',
                    }}>
                      Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock
                        size={17}
                        color="#4b5563"
                        style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Min 6 characters"
                        style={{ ...inputBase, paddingRight: '44px' }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#22c55e';
                          e.target.style.background = 'rgba(34,197,94,0.05)';
                          e.target.style.boxShadow = '0 0 0 3px rgba(34,197,94,0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                          e.target.style.background = 'rgba(255,255,255,0.04)';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#4b5563',
                          padding: '0',
                          display: 'flex',
                        }}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>

                    {/* Password strength */}
                    {formData.password && (
                      <div style={{ marginTop: '8px' }}>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                          {[1, 2, 3, 4].map((level) => (
                            <div key={level} style={{
                              height: '3px',
                              flex: 1,
                              borderRadius: '2px',
                              background: formData.password.length >= level * 3
                                ? level <= 1 ? '#ef4444'
                                  : level <= 2 ? '#f59e0b'
                                  : level <= 3 ? '#3b82f6'
                                  : '#22c55e'
                                : 'rgba(255,255,255,0.08)',
                              transition: 'background 0.3s',
                            }} />
                          ))}
                        </div>
                        <p style={{
                          fontSize: '11px',
                          color: formData.password.length < 4 ? '#ef4444'
                            : formData.password.length < 7 ? '#f59e0b'
                            : formData.password.length < 10 ? '#3b82f6'
                            : '#22c55e',
                        }}>
                          {formData.password.length < 4 ? 'Weak password'
                            : formData.password.length < 7 ? 'Fair password'
                            : formData.password.length < 10 ? 'Good password'
                            : 'Strong password ✓'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div>
                    <label style={{
                      color: '#9ca3af',
                      fontSize: '13px',
                      fontWeight: '500',
                      display: 'block',
                      marginBottom: '7px',
                    }}>
                      Confirm Password
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock
                        size={17}
                        color="#4b5563"
                        style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
                      />
                      <input
                        type={showConfirm ? 'text' : 'password'}
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        placeholder="Password dobara likho"
                        style={{
                          ...inputBase,
                          paddingRight: '44px',
                          borderColor: formData.confirmPassword
                            ? formData.password === formData.confirmPassword
                              ? '#22c55e'
                              : '#ef4444'
                            : 'rgba(255,255,255,0.08)',
                        }}
                        onFocus={(e) => {
                          e.target.style.boxShadow = '0 0 0 3px rgba(34,197,94,0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        style={{
                          position: 'absolute',
                          right: '14px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#4b5563',
                          padding: '0',
                          display: 'flex',
                        }}
                      >
                        {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {formData.confirmPassword && (
                      <p style={{
                        fontSize: '11px',
                        marginTop: '5px',
                        color: formData.password === formData.confirmPassword ? '#22c55e' : '#ef4444',
                      }}>
                        {formData.password === formData.confirmPassword
                          ? '✓ Passwords match kar rahe hain'
                          : '✗ Passwords match nahi kar rahe'}
                      </p>
                    )}
                  </div>

                  {/* Next Button */}
                  <motion.button
                    type="button"
                    onClick={handleNext}
                    whileHover={{ scale: 1.02, boxShadow: '0 8px 25px rgba(34,197,94,0.3)' }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      width: '100%',
                      padding: '14px',
                      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                      color: '#000',
                      fontWeight: '800',
                      fontSize: '16px',
                      borderRadius: '12px',
                      border: 'none',
                      cursor: 'pointer',
                      marginTop: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      letterSpacing: '0.3px',
                    }}
                  >
                    Next Step
                    <ChevronRight size={20} strokeWidth={2.5} />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2 ── */}
            {step === 2 && (
              <motion.form
                key="step2"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
              >
                <h2 style={{
                  color: '#fff',
                  fontSize: '22px',
                  fontWeight: '800',
                  marginBottom: '6px',
                }}>
                  Fitness Profile
                </h2>
                <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
                  Apni body stats aur goal set karo
                </p>

                {/* Body Stats */}
                <div style={{ marginBottom: '20px' }}>
                  <p style={{
                    color: '#9ca3af',
                    fontSize: '12px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginBottom: '12px',
                  }}>
                    Body Stats (Optional)
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    {[
                      { label: 'Age', key: 'age', placeholder: '25', suffix: 'yrs' },
                      { label: 'Weight', key: 'weight', placeholder: '70', suffix: 'kg' },
                      { label: 'Height', key: 'height', placeholder: '175', suffix: 'cm' },
                    ].map((field) => (
                      <div key={field.key}>
                        <label style={{
                          color: '#9ca3af',
                          fontSize: '11px',
                          fontWeight: '500',
                          display: 'block',
                          marginBottom: '6px',
                          textAlign: 'center',
                        }}>
                          {field.label}
                        </label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type="number"
                            value={formData[field.key]}
                            onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                            placeholder={field.placeholder}
                            style={{
                              width: '100%',
                              background: 'rgba(255,255,255,0.04)',
                              border: '1.5px solid rgba(255,255,255,0.08)',
                              borderRadius: '10px',
                              padding: '10px 8px',
                              color: '#fff',
                              fontSize: '16px',
                              fontWeight: '700',
                              outline: 'none',
                              boxSizing: 'border-box',
                              textAlign: 'center',
                              transition: 'all 0.2s',
                            }}
                            onFocus={(e) => {
                              e.target.style.borderColor = '#22c55e';
                              e.target.style.boxShadow = '0 0 0 3px rgba(34,197,94,0.1)';
                            }}
                            onBlur={(e) => {
                              e.target.style.borderColor = 'rgba(255,255,255,0.08)';
                              e.target.style.boxShadow = 'none';
                            }}
                          />
                          <span style={{
                            display: 'block',
                            textAlign: 'center',
                            color: '#4b5563',
                            fontSize: '11px',
                            marginTop: '4px',
                          }}>
                            {field.suffix}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fitness Goal */}
                <div style={{ marginBottom: '24px' }}>
                  <p style={{
                    color: '#9ca3af',
                    fontSize: '12px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}>
                    <Target size={13} color="#22c55e" />
                    Fitness Goal
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {goals.map((goal) => (
                      <motion.button
                        key={goal.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, fitnessGoal: goal.value })}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        style={{
                          padding: '12px 16px',
                          borderRadius: '12px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          background: formData.fitnessGoal === goal.value
                            ? 'rgba(34,197,94,0.12)'
                            : 'rgba(255,255,255,0.02)',
                          border: formData.fitnessGoal === goal.value
                            ? '1.5px solid #22c55e'
                            : '1.5px solid rgba(255,255,255,0.06)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <div>
                          <p style={{
                            color: formData.fitnessGoal === goal.value ? '#22c55e' : '#e5e7eb',
                            fontWeight: formData.fitnessGoal === goal.value ? '700' : '500',
                            fontSize: '14px',
                            marginBottom: '2px',
                          }}>
                            {goal.label}
                          </p>
                          <p style={{ color: '#6b7280', fontSize: '12px' }}>
                            {goal.desc}
                          </p>
                        </div>
                        {formData.fitnessGoal === goal.value && (
                          <div style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            background: '#22c55e',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}>
                            <Check size={13} color="#000" strokeWidth={3} />
                          </div>
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    style={{
                      flex: 1,
                      padding: '13px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1.5px solid rgba(255,255,255,0.1)',
                      color: '#9ca3af',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      fontSize: '15px',
                      fontWeight: '600',
                      transition: 'all 0.2s',
                      fontFamily: 'inherit',
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.borderColor = 'rgba(255,255,255,0.25)';
                      e.target.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.borderColor = 'rgba(255,255,255,0.1)';
                      e.target.style.color = '#9ca3af';
                    }}
                  >
                    ← Back
                  </button>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02, boxShadow: loading ? 'none' : '0 8px 25px rgba(34,197,94,0.3)' }}
                    whileTap={{ scale: loading ? 1 : 0.98 }}
                    style={{
                      flex: 2,
                      padding: '13px',
                      background: loading
                        ? 'rgba(34,197,94,0.35)'
                        : 'linear-gradient(135deg, #22c55e, #16a34a)',
                      color: '#000',
                      fontWeight: '800',
                      fontSize: '15px',
                      borderRadius: '12px',
                      border: 'none',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      fontFamily: 'inherit',
                    }}
                  >
                    {loading ? (
                      <>
                        <div style={{
                          width: '18px',
                          height: '18px',
                          border: '3px solid rgba(0,0,0,0.3)',
                          borderTopColor: '#000',
                          borderRadius: '50%',
                          animation: 'spin 0.8s linear infinite',
                        }} />
                        Creating Account...
                      </>
                    ) : (
                      '🎉 Create Account'
                    )}
                  </motion.button>
                </div>
              </motion.form>
            )}

          </AnimatePresence>

          {/* Footer Link */}
          <p style={{
            textAlign: 'center',
            color: '#6b7280',
            marginTop: '24px',
            fontSize: '14px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            paddingTop: '20px',
          }}>
            Pehle se account hai?{' '}
            <Link
              to="/login"
              style={{
                color: '#22c55e',
                fontWeight: '600',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
              onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
            >
              Login karo →
            </Link>
          </p>
        </div>
      </motion.div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        input[type="number"]::-webkit-outer-spin-button,
        input[type="number"]::-webkit-inner-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
        }
        input::placeholder {
          color: #374151;
        }
      `}</style>
    </div>
  );
};

export default Register;