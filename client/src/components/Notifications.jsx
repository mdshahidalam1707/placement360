import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Notifications({ user }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, [user?.uid]);

  const loadNotifications = () => {
    try {
      const key = `notifications_${user?.uid}`;
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      setNotifications(saved);
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
    setLoading(false);
  };

  const addNotification = (message, type, extra = {}) => {
    const key = `notifications_${user?.uid}`;
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    const newNotif = {
      id: Date.now(),
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
      ...extra
    };
    const updated = [newNotif, ...existing].slice(0, 50);
    localStorage.setItem(key, JSON.stringify(updated));
    setNotifications(updated);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = (notification) => {
    // Mark as read
    const key = `notifications_${user?.uid}`;
    const updated = notifications.map(n => 
      n.id === notification.id ? { ...n, read: true } : n
    );
    localStorage.setItem(key, JSON.stringify(updated));
    setNotifications(updated);

    switch (notification.type) {
      case "chat":
      case "message":
        if (notification.projectId) {
          navigate(`/chat/${notification.projectId}`);
        } else {
          navigate("/messages");
        }
        break;
      case "proposal":
        navigate("/proposals");
        break;
      case "deal":
        navigate(`/project/${notification.projectId}`);
        break;
      case "application":
        navigate("/my-applications");
        break;
      default:
        navigate("/dashboard");
    }
    setShowDropdown(false);
  };

  const markAllAsRead = () => {
    const key = `notifications_${user?.uid}`;
    const updated = notifications.map(n => ({ ...n, read: true }));
    localStorage.setItem(key, JSON.stringify(updated));
    setNotifications(updated);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case "chat":
      case "message": return "💬";
      case "proposal": return "📋";
      case "deal": return "🤝";
      case "application": return "📝";
      case "accepted": return "✅";
      case "rejected": return "❌";
      default: return "🔔";
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-blue-200 hover:text-white"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center text-gray-500">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-2xl">🔔</span>
                </div>
                <p className="text-sm">No notifications yet</p>
              </div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-blue-50 transition-colors ${
                    !notif.read ? "bg-blue-50/50" : ""
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl">{getNotificationIcon(notif.type)}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${!notif.read ? "font-semibold text-gray-900" : "text-gray-700"}`}>
                        {notif.message}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTime(notif.createdAt)}
                      </p>
                    </div>
                    {!notif.read && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-2 border-t border-gray-100">
              <button
                onClick={() => { navigate("/dashboard"); setShowDropdown(false); }}
                className="w-full text-center text-sm text-blue-600 hover:text-blue-800 py-2"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const createNotification = (userId, message, type, extraData = {}) => {
  try {
    const key = `notifications_${userId}`;
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    const newNotif = {
      id: Date.now(),
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
      ...extraData
    };
    const updated = [newNotif, ...existing].slice(0, 50);
    localStorage.setItem(key, JSON.stringify(updated));
  } catch (error) {
    console.error("Error creating notification:", error);
  }
};

