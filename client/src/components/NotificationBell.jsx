import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, orderBy, onSnapshot, updateDoc, doc, serverTimestamp, addDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function NotificationBell({ user }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    
    const q = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setNotifications(notifs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleClick = async (notification) => {
    if (!notification.read) {
      try {
        await updateDoc(doc(db, "notifications", notification.id), {
          read: true,
          readAt: serverTimestamp()
        });
      } catch (e) {
        console.log("Could not mark as read");
      }
    }

    switch (notification.type) {
      case "chat":
      case "message":
        navigate(notification.projectId ? `/chat/${notification.projectId}` : "/messages");
        break;
      case "proposal":
        navigate("/proposals");
        break;
      default:
        navigate("/dashboard");
    }
    setShowDropdown(false);
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.read);
    for (const notif of unread) {
      try {
        await updateDoc(doc(db, "notifications", notif.id), {
          read: true,
          readAt: serverTimestamp()
        });
      } catch (e) {
        console.log("Could not mark as read");
      }
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp?.toDate) return "";
    const date = timestamp.toDate();
    const diff = Date.now() - date.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return date.toLocaleDateString();
  };

  const getIcon = (type) => {
    switch (type) {
      case "message": return "💬";
      case "proposal": return "📋";
      case "accepted": return "✅";
      case "rejected": return "❌";
      default: return "🔔";
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors relative"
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
          <div className="p-3 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-green-500 to-emerald-500 text-white">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-xs text-green-100 hover:text-white">
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center">
                <div className="w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-gray-500 text-sm">No notifications</div>
            ) : (
              notifications.map(notif => (
                <div
                  key={notif.id}
                  onClick={() => handleClick(notif)}
                  className={`p-3 border-b border-gray-50 cursor-pointer hover:bg-green-50 ${!notif.read ? "bg-green-50/50" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{getIcon(notif.type)}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${!notif.read ? "font-semibold text-gray-900" : "text-gray-600"}`}>
                        {notif.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">{formatTime(notif.createdAt)}</p>
                    </div>
                    {!notif.read && <span className="w-2 h-2 bg-green-500 rounded-full"></span>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

