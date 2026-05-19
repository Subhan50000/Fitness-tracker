import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // ✅ Token change hone par profile fetch karo
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  // ✅ Profile fetch
  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/auth/profile`);
      setUser(data);
    } catch (error) {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // ✅ REGISTER
  const register = async (userData) => {
    const { data } = await axios.post(`${API_URL}/auth/register`, userData);

    localStorage.setItem('token', data.token);
    setToken(data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;

    setUser(data.user);   // ✅ FIXED
    return data.user;
  };

  // ✅ LOGIN
  const login = async (email, password) => {
    const { data } = await axios.post(`${API_URL}/auth/login`, { email, password });

    localStorage.setItem('token', data.token);
    setToken(data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;

    setUser(data.user);   // ✅ ✅ ✅ IMPORTANT FIX
    return data.user;
  };

  // ✅ LOGOUT
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  // ✅ UPDATE PROFILE
  const updateProfile = async (userData) => {
    const { data } = await axios.put(`${API_URL}/auth/profile`, userData);

    setUser(data.user);  // ✅ updated structure
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        token,
        register,
        login,
        logout,
        updateProfile,
        fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};