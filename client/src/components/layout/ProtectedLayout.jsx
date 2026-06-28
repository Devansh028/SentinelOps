import React, { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import AppShell from "./AppShell";
import { initiateSocketConnection, disconnectSocket } from "../../sockets";
import { fetchNotifications, fetchUnreadCount, addNotification } from "../../redux/slices/notificationSlice";

const ProtectedLayout = () => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Load initial user notifications
    dispatch(fetchNotifications());
    dispatch(fetchUnreadCount());

    // Connect to live updates via Socket.IO
    const token = localStorage.getItem("token");
    if (token) {
      const socket = initiateSocketConnection(token);
      socket.connect();

      // Listen for notifications
      socket.on("notification:new", (notif) => {
        console.log("[ProtectedLayout] Live notification received:", notif);
        dispatch(addNotification(notif));
      });
    }

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, dispatch]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
};

export default ProtectedLayout;
