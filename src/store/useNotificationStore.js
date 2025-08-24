import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import { useAuthStore } from "./useAuthStore.js";
import toast from "react-hot-toast";

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  getNotifications: async (page = 1) => {
    set({ isLoading: true });
    try {
      const res = await axiosInstance.get(`/notifications?page=${page}`);
      set({ 
        notifications: res.data.notifications,
        unreadCount: res.data.unreadCount,
        isLoading: false 
      });
    } catch (error) {
      console.error("Error fetching notifications:", error);
      set({ isLoading: false });
    }
  },

  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1
    }));
  },

  markAsRead: async (notificationId) => {
    try {
      await axiosInstance.patch(`/notifications/${notificationId}/read`);
      set((state) => ({
        notifications: state.notifications.map(n => 
          n._id === notificationId ? { ...n, isRead: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1)
      }));
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  },

  markAllAsRead: async () => {
    try {
      const currentState = get();
      const response = await axiosInstance.patch("/notifications/read-all");
      
      // Force state update
      set({
        notifications: currentState.notifications.map(n => ({ ...n, isRead: true })),
        unreadCount: 0
      });
      
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error(`Failed to mark notifications as read: ${error.response?.data?.error || error.message}`);
    }
  },

  deleteNotification: async (notificationId) => {
    try {
      await axiosInstance.delete(`/notifications/${notificationId}`);
      set((state) => ({
        notifications: state.notifications.filter(n => n._id !== notificationId)
      }));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  },

  subscribeToNotifications: () => {
    const { socket } = useAuthStore.getState();
    if (!socket) return;

    socket.on("newNotification", (notification) => {
      get().addNotification(notification);
      
      // Show browser notification if permission granted
      if (Notification.permission === "granted") {
        new Notification(notification.title, {
          body: notification.message,
          icon: "/favicon.ico",
        });
      }
      
      // Show toast notification
      toast.success(notification.title);
    });

    socket.on("mentioned", (data) => {
      toast.success(`You were mentioned by ${data.mentionedBy.fullName}`);
    });
  },

  unsubscribeFromNotifications: () => {
    const { socket } = useAuthStore.getState();
    if (!socket) return;

    socket.off("newNotification");
    socket.off("mentioned");
  },

  requestNotificationPermission: async () => {
    if ("Notification" in window && Notification.permission === "default") {
      const permission = await Notification.requestPermission();
      return permission === "granted";
    }
    return Notification.permission === "granted";
  },
}));