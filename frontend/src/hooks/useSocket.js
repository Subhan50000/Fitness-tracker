import { useEffect } from "react";
import { io } from "socket.io-client";
import { useNotifications } from "../context/NotificationContext";

const socket = io("http://localhost:5000");

const useSocket = () => {
  const { addNotification } = useNotifications();

  useEffect(() => {
    socket.on("newNotification", (data) => {
      if (data.type === "reminder") {
        addNotification(data);
      }
    });

    return () => {
      socket.off("newNotification");
    };
  }, []);
};

export default useSocket;