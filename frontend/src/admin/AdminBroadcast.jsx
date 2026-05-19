const sendBroadcast = async () => {
  await axios.post(`${API}/admin/broadcast`, { title, message }, {
    headers: { Authorization: `Bearer ${token}` },
  });
};