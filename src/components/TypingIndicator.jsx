import { useState, useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore";

const TypingIndicator = ({ roomId, receiverId }) => {
  const [typingUsers, setTypingUsers] = useState([]);
  const { socket, authUser } = useAuthStore();

  useEffect(() => {
    if (!socket) {
      return;
    }

    socket.on("userTyping", (data) => {
      if (roomId && data.roomId === roomId) {
        // For room typing
        if (data.isTyping && data.userId !== authUser?._id) {
          setTypingUsers((prev) => {
            const filtered = prev.filter((u) => u.userId !== data.userId);
            return [...filtered, { userId: data.userId, user: data.user }];
          });
        } else {
          setTypingUsers((prev) =>
            prev.filter((u) => u.userId !== data.userId)
          );
        }
      } else if (receiverId && data.userId && !data.roomId) {
        // For direct message typing
        if (data.isTyping && data.userId !== authUser?._id) {
          setTypingUsers([{ userId: data.userId, user: data.user }]);
        } else {
          setTypingUsers([]);
        }
      }
    });

    return () => {
      socket.off("userTyping");
    };
  }, [socket, roomId, receiverId, authUser?._id]);

  // Auto-clear typing indicators after 3 seconds of inactivity
  useEffect(() => {
    if (typingUsers.length > 0) {
      const timer = setTimeout(() => {
        setTypingUsers([]);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [typingUsers]);

  if (typingUsers.length === 0) return null;

  const getTypingText = () => {
    if (typingUsers.length === 1) {
      return `${typingUsers[0].user?.fullName || "Someone"} is typing...`;
    } else if (typingUsers.length === 2) {
      return `${typingUsers[0].user?.fullName} and ${typingUsers[1].user?.fullName} are typing...`;
    } else {
      return `${typingUsers.length} people are typing...`;
    }
  };

  return (
    <div className="px-4 py-2">
      <div className="flex items-start gap-2">
        {/* Avatar for direct messages */}
        {!roomId && typingUsers.length === 1 && (
          <div className="avatar">
            <div className="w-8 h-8 rounded-full">
              <img
                src={typingUsers[0].user?.profilePic || "/avatar.png"}
                alt={typingUsers[0].user?.fullName || "User"}
              />
            </div>
          </div>
        )}

        {/* Typing bubble like WhatsApp */}
        <div className="bg-base-200 rounded-2xl px-4 py-2 max-w-xs">
          <div className="flex items-center gap-2">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-base-content/60 rounded-full animate-bounce"></div>
              <div
                className="w-2 h-2 bg-base-content/60 rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></div>
              <div
                className="w-2 h-2 bg-base-content/60 rounded-full animate-bounce"
                style={{ animationDelay: "0.4s" }}
              ></div>
            </div>
            {roomId && (
              <span className="text-xs text-base-content/70">
                {getTypingText()}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
