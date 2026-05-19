import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

const AdminLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    const token = localStorage.getItem("token");
    const { data } = await axios.get(`${API}/admin/logs`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setLogs(data);
  };

  return (
    <div>
      <h2>Activity Logs</h2>
      {logs.map((log) => (
        <div key={log._id}>
          {log.action} by {log.performedBy?.name}
        </div>
      ))}
    </div>
  );
};

export default AdminLogs;