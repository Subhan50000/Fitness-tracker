import { createContext, useContext, useState, useRef } from "react";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const audioRef = useRef(null);

  // ✅ Sound file load
  if (!audioRef.current) {
    audioRef.current = new Audio("/notification.mp3"); 
  }

  const addNotification = (notification) => {
    setNotifications(prev => [
      { ...notification, id: Date.now(), read: false },
      ...prev
    ]);

    // ✅ Play sound
    try {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    } catch (err) {
      console.log("Sound play blocked by browser");
    }
  };

  const markAllRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      addNotification,
      markAllRead,
      unreadCount
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);