import { useAuthStore } from "../store/useAuthStore";

const OnlineStatus = ({ userId, size = "sm" }) => {
  const { onlineUsers } = useAuthStore();
  
  // Ensure both userId and onlineUsers items are strings for comparison
  const isOnline = onlineUsers.includes(String(userId));
  

  
  const sizeClasses = {
    xs: "w-3 h-3",
    sm: "w-4 h-4", 
    md: "w-5 h-5",
    lg: "w-6 h-6"
  };

  return (
    <div 
      className={`${sizeClasses[size]} rounded-full border-2 border-white ${
        isOnline ? 'bg-green-500' : 'bg-gray-400'
      } absolute -bottom-0 -right-0 z-10 shadow-lg`}
    />
  );
};

export default OnlineStatus;