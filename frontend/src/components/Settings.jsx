import { useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { Settings, Bell, Globe, Palette } from "lucide-react";

const API = "http://localhost:5000/api";

const SettingsPage = () => {
  const { user, updateProfile } = useAuth();

  const [preferences, setPreferences] = useState({
    notifications: user?.preferences?.notifications ?? true,
    units: user?.preferences?.units ?? "metric",
    theme: user?.preferences?.theme ?? "dark",
  });

  const handleSave = async () => {
    try {
      await axios.put(`${API}/auth/profile`, {
        preferences
      });

      toast.success("Settings updated successfully ✅");
    } catch (err) {
      toast.error("Failed to update settings");
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "20px" }}>
      
      {/* HEADER */}
      <div style={{ marginBottom: 30 }}>
        <h1 style={{
          fontSize: "clamp(22px,4vw,30px)",
          fontWeight: 900,
          background: "linear-gradient(135deg,#9d4edd,#22d3ee)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          Settings & Preferences
        </h1>

        <p style={{ color: "var(--secondary-text)", marginTop: 6 }}>
          Customize your application experience
        </p>
      </div>

      {/* SETTINGS CARD */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: "var(--card-bg)",
          border: "1px solid var(--border-color)",
          borderRadius: 20,
          padding: 24,
        }}
      >

        {/* ✅ Notifications */}
        <div style={rowStyle}>
          <div style={rowLeftStyle}>
            <Bell size={20} />
            <div>
              <h3>Enable Notifications</h3>
              <p style={subTextStyle}>Receive workout & reminder alerts</p>
            </div>
          </div>

          <input
            type="checkbox"
            checked={preferences.notifications}
            onChange={(e) =>
              setPreferences({
                ...preferences,
                notifications: e.target.checked,
              })
            }
          />
        </div>

        <hr style={dividerStyle} />

        {/* ✅ Units */}
        <div style={rowStyle}>
          <div style={rowLeftStyle}>
            <Globe size={20} />
            <div>
              <h3>Units</h3>
              <p style={subTextStyle}>Choose metric or imperial system</p>
            </div>
          </div>

          <select
            value={preferences.units}
            onChange={(e) =>
              setPreferences({
                ...preferences,
                units: e.target.value,
              })
            }
            style={selectStyle}
          >
            <option value="metric">Metric (kg, cm)</option>
            <option value="imperial">Imperial (lb, ft)</option>
          </select>
        </div>

        <hr style={dividerStyle} />

        {/* ✅ Theme Preference */}
        <div style={rowStyle}>
          <div style={rowLeftStyle}>
            <Palette size={20} />
            <div>
              <h3>Default Theme</h3>
              <p style={subTextStyle}>Select your preferred theme</p>
            </div>
          </div>

          <select
            value={preferences.theme}
            onChange={(e) =>
              setPreferences({
                ...preferences,
                theme: e.target.value,
              })
            }
            style={selectStyle}
          >
            <option value="dark">Dark Mode</option>
            <option value="light">Light Mode</option>
          </select>
        </div>

        {/* ✅ SAVE BUTTON */}
        <div style={{ marginTop: 30, textAlign: "right" }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSave}
            style={{
              padding: "12px 24px",
              background: "linear-gradient(135deg,#9d4edd,#6366f1)",
              border: "none",
              borderRadius: 12,
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Save Changes
          </motion.button>
        </div>

      </motion.div>
    </div>
  );
};

const rowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 20,
};

const rowLeftStyle = {
  display: "flex",
  gap: 12,
  alignItems: "center",
};

const subTextStyle = {
  fontSize: 13,
  color: "var(--secondary-text)",
};

const dividerStyle = {
  border: "none",
  borderTop: "1px solid var(--border-color)",
  margin: "20px 0",
};

const selectStyle = {
  padding: "8px 12px",
  borderRadius: 8,
  border: "1px solid var(--border-color)",
  background: "var(--card-bg)",
  color: "var(--text-color)",
};

export default SettingsPage;