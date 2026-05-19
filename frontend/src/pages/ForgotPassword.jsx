import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { Mail } from "lucide-react";

const API = "http://localhost:5000/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API}/auth/forgot-password`, { email });

      toast.success("OTP sent to your email ✅");

      // ✅ IMPORTANT — Redirect after OTP send
      navigate("/reset-password", { state: { email } });

    } catch (err) {
      toast.error(err.response?.data?.message || "Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="auth-card"
      >
        <h2 style={{ marginBottom: 10 }}>Forgot Password</h2>
        <p style={{ marginBottom: 20, color: "#9ca3af" }}>
          Enter your email to receive OTP
        </p>

        <form onSubmit={handleSubmit}>
          <div style={{ position: "relative", marginBottom: 20 }}>
            <Mail
              size={18}
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#6b7280"
              }}
            />

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              style={{
                width: "100%",
                padding: "12px 12px 12px 44px",
                borderRadius: 10,
                border: "1px solid var(--border-color)",
                background: "var(--card-bg)",
                color: "var(--text-color)"
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: 10,
              background: "#22c55e",
              color: "#000",
              fontWeight: 700,
              border: "none",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default ForgotPassword;