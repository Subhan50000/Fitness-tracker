import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { Lock, Mail, CheckCircle, RefreshCw } from "lucide-react";
import { useLocation } from "react-router-dom";

const API = "http://localhost:5000/api";

const ResetPassword = () => {
  const location = useLocation();

  const [step, setStep] = useState(
    location.state?.email ? "otp" : "email"
  );

  const [form, setForm] = useState({
    email: location.state?.email || "",
    otp: ["", "", "", "", "", ""],
    newPassword: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(300);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef([]);

  useEffect(() => {
    if (step === "otp" && timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
    if (timer === 0) setCanResend(true);
  }, [timer, step]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/auth/forgot-password`, { email: form.email });
      toast.success("OTP sent ✅");
      setStep("otp");
      setTimer(300);
      setCanResend(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleOTPChange = (index, value) => {
    if (value.length > 1) return;

    const newOTP = [...form.otp];
    newOTP[index] = value;
    setForm({ ...form, otp: newOTP });

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !form.otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();

    if (form.newPassword !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const otpString = form.otp.join("");
    if (otpString.length !== 6) {
      toast.error("Enter complete OTP");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/auth/reset-password`, {
        email: form.email,
        otp: otpString,
        newPassword: form.newPassword
      });

      toast.success("Password reset successful ✅");
      setStep("success");

      setTimeout(() => {
        window.location.href = "/login";
      }, 3000);

    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="otp-wrapper">

      {/* Floating Background */}
      <div className="bg-orb orb1"></div>
      <div className="bg-orb orb2"></div>

      <motion.div
        initial={{ opacity: 0, y: 40, rotateX: -10 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: "spring", stiffness: 80 }}
        className="otp-card"
      >

        <AnimatePresence mode="wait">

          {/* EMAIL STEP */}
          {step === "email" && (
            <motion.div key="email" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2>Forgot Password?</h2>
              <p>Enter your email to receive OTP</p>

              <form onSubmit={handleSendOTP}>
                <div className="input-3d">
                  <Mail size={18} />
                  <input
                    type="email"
                    placeholder="Enter your email"
                    required
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </div>

                <button className="btn-3d" disabled={loading}>
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              </form>
            </motion.div>
          )}

          {/* OTP STEP */}
          {step === "otp" && (
            <motion.div key="otp" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2>Verify OTP</h2>
              <p>Enter the 6-digit code sent to {form.email}</p>

              <div className="otp-container">
                {form.otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOTPChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="otp-box-3d"
                  />
                ))}
              </div>

              <div className="timer">
                {canResend ? (
                  <button className="resend-btn">
                    <RefreshCw size={14} /> Resend OTP
                  </button>
                ) : (
                  <span>Resend in {formatTime(timer)}</span>
                )}
              </div>

              <button
                className="btn-3d"
                onClick={() => setStep("password")}
                disabled={form.otp.join("").length !== 6}
              >
                Verify OTP
              </button>
            </motion.div>
          )}

          {/* PASSWORD STEP */}
          {step === "password" && (
            <motion.div key="password" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2>Reset Password</h2>

              <form onSubmit={handleReset}>
                <div className="input-3d">
                  <Lock size={18} />
                  <input
                    type="password"
                    placeholder="New Password"
                    required
                    value={form.newPassword}
                    onChange={(e) =>
                      setForm({ ...form, newPassword: e.target.value })
                    }
                  />
                </div>

                <div className="input-3d">
                  <Lock size={18} />
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    required
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm({ ...form, confirmPassword: e.target.value })
                    }
                  />
                </div>

                <button className="btn-3d" disabled={loading}>
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            </motion.div>
          )}

          {/* SUCCESS STEP */}
          {step === "success" && (
            <motion.div key="success" initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <CheckCircle size={80} color="#22c55e" />
              <h2>Success!</h2>
              <p>Password reset successful.</p>
            </motion.div>
          )}

        </AnimatePresence>
      </motion.div>

      <style>{`
        .otp-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: radial-gradient(circle at 30% 20%, #1e293b, #0f172a);
          position: relative;
          overflow: hidden;
        }

        .bg-orb {
          position: absolute;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.3;
        }

        .orb1 { background: #6366f1; top: -100px; left: -100px; }
        .orb2 { background: #22c55e; bottom: -100px; right: -100px; }

        .otp-card {
          width: 100%;
          max-width: 420px;
          padding: 40px;
          border-radius: 24px;
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(30px);
          border: 1px solid rgba(255,255,255,0.1);
          box-shadow: 0 30px 60px rgba(0,0,0,0.6);
          text-align: center;
        }

        .input-3d {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          border-radius: 12px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          margin-bottom: 16px;
        }

        .input-3d input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: #fff;
        }

        .otp-container {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin: 30px 0;
        }

        .otp-box-3d {
          width: 55px;
          height: 65px;
          border-radius: 14px;
          border: 2px solid rgba(255,255,255,0.2);
          background: rgba(255,255,255,0.05);
          font-size: 24px;
          font-weight: 700;
          text-align: center;
          color: #fff;
          transition: 0.3s;
        }

        .otp-box-3d:focus {
          border-color: #22c55e;
          box-shadow: 0 0 20px rgba(34,197,94,0.5);
          transform: scale(1.05);
        }

        .btn-3d {
          width: 100%;
          padding: 14px;
          border-radius: 14px;
          border: none;
          font-weight: 700;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff;
          cursor: pointer;
          transition: 0.3s;
        }

        .btn-3d:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(99,102,241,0.4);
        }

        .timer {
          margin-bottom: 20px;
          color: #22c55e;
        }
      `}</style>
    </div>
  );
};

export default ResetPassword;