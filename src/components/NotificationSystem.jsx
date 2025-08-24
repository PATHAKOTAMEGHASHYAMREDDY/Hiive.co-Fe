import { useState, useEffect } from "react";
import { useNotificationStore } from "../store/useNotificationStore";
import { useAuthStore } from "../store/useAuthStore";
import { Bell, X, Check, CheckCheck, MessageCircle, AtSign, Pin, Users } from "lucide-react";

const NotificationSystem = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const { 
    notifications, 
    unreadCount, 
    isLoading,
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    subscribeToNotifications,
    unsubscribeFromNotifications,
    requestNotificationPermission
  } = useNotificationStore();
  const { socket } = useAuthStore();

  useEffect(() => {
    getNotifications();
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    if (socket) {
      subscribeToNotifications();
      return () => unsubscribeFromNotifications();
    }
  }, [socket]);



  const getNotificationIcon = (type) => {
    switch (type) {
      case "mention":
        return <AtSign size={16} className="text-primary" />;
      case "reply":
        return <MessageCircle size={16} className="text-info" />;
      case "message_pin":
        return <Pin size={16} className="text-warning" />;
      case "direct_message":
        return <MessageCircle size={16} className="text-success" />;
      case "room_join":
        return <Users size={16} className="text-success" />;
      case "room_leave":
        return <Users size={16} className="text-warning" />;
      default:
        return <Bell size={16} className="text-base-content" />;
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return "Just now";
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => {
          setShowDropdown(!showDropdown);
        }}
        className="btn btn-ghost btn-circle relative"
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-error text-error-content text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 top-12 w-80 bg-base-100 border border-base-300 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden">
          <div className="p-3 border-b border-base-300 flex items-center justify-between">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={async () => {
                  try {
                    await markAllAsRead();
                    // Refresh notifications to ensure state is in sync
                    await getNotifications();
                    // Don't close dropdown immediately so user can see the result
                    setTimeout(() => setShowDropdown(false), 1000);
                  } catch (error) {
                    console.error("📝 Error in mark all read:", error);
                  }
                }}
                className="btn btn-xs btn-ghost gap-1"
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="p-4 text-center">
              <span className="loading loading-spinner loading-sm"></span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-4 text-center text-base-content/60">
              <Bell size={32} className="mx-auto mb-2 opacity-50" />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-3 border-b border-base-300 hover:bg-base-200 cursor-pointer transition-colors ${
                    !notification.isRead ? "bg-primary/5 border-l-4 border-l-primary" : ""
                  }`}
                  onClick={() => !notification.isRead && markAsRead(notification._id)}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-sm truncate">{notification.title}</h4>
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                        )}
                      </div>
                      <p className="text-sm text-base-content/70 mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      <p className="text-xs text-base-content/50 mt-1">
                        {formatTime(notification.createdAt)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notification._id);
                      }}
                      className="btn btn-ghost btn-xs flex-shrink-0"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationSystem;