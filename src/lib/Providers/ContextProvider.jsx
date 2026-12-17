import { createContext, useContext, useEffect, useRef, useState } from "react";
import { message } from "antd";
import { io } from "socket.io-client";

const AppContext = createContext(undefined);

// updated context provider to handle socket connection and message API

const ContextProvider = ({ children }) => {
  const [messageApi, contextHolder] = message.useMessage();
  const [socket, setSocket] = useState(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || socketRef.current) return;

    const socketData = io(import.meta.env.VITE_IMAGE_URL, {
      transports: ["websocket"],
      auth: { token },
    });
    socketRef.current = socketData;

    socketData.on("connect", () => {

      setSocket(socketData);
    });
    socketData.on("disconnect", (reason) => {

    });
    socketData.on("connect_error", (err) => {
      console.error("⚠️ socket connect_error:", err.message);
    });

    return () => {
      socketData.removeAllListeners();
      socketData.disconnect();
      socketRef.current = null;
    };
  }, []);

  return (
    <AppContext.Provider value={{ socket, messageApi }}>
      {contextHolder}
      {children}
    </AppContext.Provider>
  );
};

export default ContextProvider;

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within a ContextProvider");
  }
  return context;
};
