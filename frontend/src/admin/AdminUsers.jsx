import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import {
  Trash2,
  Shield,
  ShieldOff,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API = "http://localhost:5000/api";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.get(`${API}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(data);
    } catch (err) {
      console.error("Users fetch error:", err);
    }
  };

  const deleteUser = async (id) => {
    const confirmDelete = window.confirm("Kya aap is user ko delete karna chahte hain?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API}/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const toggleBlock = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(`${API}/admin/users/toggle/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) {
      console.error("Block toggle error:", err);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const name = u.name?.toLowerCase() || "";
      const email = u.email?.toLowerCase() || "";
      const query = search.toLowerCase();
      return name.includes(query) || email.includes(query);
    });
  }, [users, search]);

  const totalUsers = filteredUsers.length;
  const totalPages = Math.ceil(totalUsers / usersPerPage);

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  return (
    <div style={{ width: "100%" }}>
      {/* ✅ HEADER */}
      <div style={{ marginBottom: 30 }}>
        <h1
          style={{
            fontFamily: "var(--font-head)",
            fontSize: 28,
            fontWeight: 900,
            background: "linear-gradient(135deg,#9d4edd,#22d3ee)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          User Management
        </h1>

        <p
          style={{
            color: "#6b7280",
            fontFamily: "var(--font-mono)",
            marginTop: 6,
          }}
        >
          Manage, block or remove users from the platform
        </p>
      </div>

      {/* ✅ SEARCH */}
      <div
        style={{
          marginBottom: 20,
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: "rgba(255,255,255,0.04)",
          padding: "10px 14px",
          borderRadius: 14,
          border: "1px solid rgba(157,78,221,0.3)",
        }}
      >
        <Search size={16} color="#9d4edd" />
        <input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#fff",
            width: "100%",
            fontFamily: "var(--font-mono)",
          }}
        />
      </div>

      {/* ✅ TABLE WRAPPER */}
      <div
        style={{
          borderRadius: 24,
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(157,78,221,0.25)",
          boxShadow: "0 0 40px rgba(157,78,221,0.12)",
          overflowX: "auto",              // ✅ RESPONSIVE FIX
          WebkitOverflowScrolling: "touch",
        }}
      >
        <table
          style={{
            width: "100%",
            minWidth: 650,                 // ✅ prevents squash
            borderCollapse: "collapse",
            color: "#e2e8f0",
          }}
        >
          <thead
            style={{
              background: "rgba(157,78,221,0.1)",
              fontFamily: "var(--font-mono)",
              textTransform: "uppercase",
              fontSize: 12,
              letterSpacing: 1,
            }}
          >
            <tr>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Role</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {currentUsers.map((u, index) => (
              <motion.tr
                key={u._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                style={{
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <td style={tdStyle}>{u.name}</td>
                <td style={tdStyle}>{u.email}</td>

                <td style={tdStyle}>
                  <span
                    style={badgeStyle(
                      u.role === "admin" ? "#9d4edd" : "#22c55e"
                    )}
                  >
                    {u.role?.toUpperCase()}
                  </span>
                </td>

                <td style={tdStyle}>
                  <span
                    style={badgeStyle(
                      u.isBlocked ? "#f87171" : "#22d3ee"
                    )}
                  >
                    {u.isBlocked ? "BLOCKED" : "ACTIVE"}
                  </span>
                </td>

                <td
                  style={{
                    ...tdStyle,
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",   // ✅ buttons wrap on mobile
                  }}
                >
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleBlock(u._id)}
                    style={iconBtnStyle}
                  >
                    {u.isBlocked ? (
                      <Shield size={16} color="#22c55e" />
                    ) : (
                      <ShieldOff size={16} color="#f87171" />
                    )}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => deleteUser(u._id)}
                    style={iconBtnStyle}
                  >
                    <Trash2 size={16} color="#f87171" />
                  </motion.button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ PAGINATION */}
      {totalPages > 1 && (
        <div
          style={{
            marginTop: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={prevPage}
            disabled={currentPage === 1}
            style={{
              ...pageBtnStyle,
              opacity: currentPage === 1 ? 0.4 : 1,
            }}
          >
            <ChevronLeft size={16} />
          </button>

          {[...Array(totalPages)].map((_, i) => {
            const pageNumber = i + 1;
            const isActive = currentPage === pageNumber;

            return (
              <button
                key={pageNumber}
                onClick={() => setCurrentPage(pageNumber)}
                style={{
                  ...pageBtnStyle,
                  background: isActive
                    ? "linear-gradient(135deg,#9d4edd,#6366f1)"
                    : "rgba(255,255,255,0.04)",
                }}
              >
                {pageNumber}
              </button>
            );
          })}

          <button
            onClick={nextPage}
            disabled={currentPage === totalPages}
            style={{
              ...pageBtnStyle,
              opacity: currentPage === totalPages ? 0.4 : 1,
            }}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
};

const thStyle = {
  padding: "14px",
  textAlign: "left",
};

const tdStyle = {
  padding: "14px",
  fontSize: 14,
};

const badgeStyle = (color) => ({
  padding: "4px 10px",
  borderRadius: 20,
  fontSize: 12,
  background: `${color}15`,
  border: `1px solid ${color}40`,
  color,
  fontFamily: "var(--font-mono)",
});

const iconBtnStyle = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10,
  padding: 6,
  cursor: "pointer",
};

const pageBtnStyle = {
  minWidth: 38,
  height: 38,
  borderRadius: 10,
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.08)",
  color: "#9ca3af",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: "var(--font-mono)",
  cursor: "pointer",
};

export default AdminUsers;