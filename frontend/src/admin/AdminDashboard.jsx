import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Users,
  Dumbbell,
  Apple,
  TrendingUp,
  Activity
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

const API = "http://localhost:5000/api";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!stats) {
    return (
      <div style={{ color: "#6b7280" }}>
        Loading analytics...
      </div>
    );
  }

  const chartData = [
    { name: "Users", value: stats.totalUsers },
    { name: "Workouts", value: stats.totalWorkouts },
    { name: "Nutrition", value: stats.totalNutrition },
    { name: "Progress", value: stats.totalProgress },
  ];

  const StatCard = ({ label, value, color, Icon }) => (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 200 }}
      style={{
        padding: 26,
        borderRadius: 22,
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${color}40`,
        boxShadow: `0 0 30px ${color}20`,
        backdropFilter: "blur(10px)",
        textAlign: "center",
      }}
    >
      <Icon size={28} color={color} style={{ marginBottom: 12 }} />

      <h2
        style={{
          color,
          fontSize: 30,
          fontWeight: 800,
          marginBottom: 6,
        }}
      >
        {value}
      </h2>

      <p style={{
        color: "#6b7280",
        fontSize: 13,
        fontFamily: "var(--font-mono)",
        textTransform: "uppercase",
        letterSpacing: 1
      }}>
        {label}
      </p>
    </motion.div>
  );

  return (
    <div>

      {/* ✅ HEADER */}
      <div style={{ marginBottom: 30 }}>
        <h1 style={{
          fontFamily: "var(--font-head)",
          fontSize: 32,
          fontWeight: 900,
          background: "linear-gradient(135deg,#9d4edd,#22d3ee)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          Admin Analytics
        </h1>
        <p style={{
          color: "#6b7280",
          fontFamily: "var(--font-mono)",
          marginTop: 6
        }}>
          Real-time platform overview
        </p>
      </div>

      {/* ✅ STATS GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 22,
          marginBottom: 40
        }}
      >
        <StatCard
          label="Total Users"
          value={stats.totalUsers}
          color="#4ade80"
          Icon={Users}
        />

        <StatCard
          label="Active Users"
          value={stats.activeUsers}
          color="#22d3ee"
          Icon={Activity}
        />

        <StatCard
          label="Workouts"
          value={stats.totalWorkouts}
          color="#9d4edd"
          Icon={Dumbbell}
        />

        <StatCard
          label="Nutrition Logs"
          value={stats.totalNutrition}
          color="#fbbf24"
          Icon={Apple}
        />

        <StatCard
          label="Progress Records"
          value={stats.totalProgress}
          color="#f472b6"
          Icon={TrendingUp}
        />
      </div>

      {/* ✅ CHART SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        style={{
          padding: 30,
          borderRadius: 24,
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(157,78,221,0.25)",
          boxShadow: "0 0 40px rgba(157,78,221,0.15)",
        }}
      >
        <h3 style={{
          color: "#9d4edd",
          marginBottom: 20,
          fontFamily: "var(--font-mono)"
        }}>
          📊 Platform Distribution
        </h3>

        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="name" stroke="#9d4edd" />
              <YAxis stroke="#9d4edd" />
              <Tooltip />
              <Bar
                dataKey="value"
                fill="#9d4edd"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

    </div>
  );
};

export default AdminDashboard;