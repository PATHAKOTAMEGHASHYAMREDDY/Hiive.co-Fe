import { useNotificationStore } from "../store/useNotificationStore";
import { axiosInstance } from "../lib/axios";

const DebugNotifications = () => {
  const { markAllAsRead, notifications, unreadCount } = useNotificationStore();

  const testDirectAPI = async () => {
    try {
      console.log("🧪 Testing direct API call...");
      const response = await axiosInstance.patch("/notifications/read-all");
      console.log("✅ Direct API call successful:", response.data);
    } catch (error) {
      console.error("❌ Direct API call failed:", error);
    }
  };

  const testStoreMethod = async () => {
    try {
      console.log("🧪 Testing store method...");
      await markAllAsRead();
      console.log("✅ Store method completed");
    } catch (error) {
      console.error("❌ Store method failed:", error);
    }
  };

  return (
    <div className="p-4 bg-base-200 rounded-lg m-4">
      <h3 className="text-lg font-bold mb-4">Debug Notifications</h3>
      
      <div className="mb-4">
        <p>Current unread count: {unreadCount}</p>
        <p>Total notifications: {notifications.length}</p>
        <p>Unread notifications: {notifications.filter(n => !n.isRead).length}</p>
      </div>

      <div className="space-x-2">
        <button 
          onClick={testDirectAPI}
          className="btn btn-primary btn-sm"
        >
          Test Direct API
        </button>
        
        <button 
          onClick={testStoreMethod}
          className="btn btn-secondary btn-sm"
        >
          Test Store Method
        </button>
      </div>
    </div>
  );
};

export default DebugNotifications;