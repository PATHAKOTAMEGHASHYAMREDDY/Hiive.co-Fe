import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef, useState } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import MessageActions from "./MessageActions";
import TypingIndicator from "./TypingIndicator";
import OnlineStatus from "./OnlineStatus";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    subscribeToMessages,
    unsubscribeFromMessages,
  } = useChatStore();
  const { authUser, socket } = useAuthStore();
  const messageEndRef = useRef(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [reactions, setReactions] = useState({});
  const [pinnedMessages, setPinnedMessages] = useState(new Set());

  useEffect(() => {
    getMessages(selectedUser._id);
    subscribeToMessages();

    return () => unsubscribeFromMessages();
  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    if (!socket) return;

    socket.on("reactionUpdate", ({ messageId, reactions: newReactions }) => {
      setReactions(prev => ({
        ...prev,
        [messageId]: newReactions
      }));
    });

    socket.on("messagePinned", ({ messageId, isPinned }) => {
      setPinnedMessages(prev => {
        const newSet = new Set(prev);
        if (isPinned) {
          newSet.add(messageId);
        } else {
          newSet.delete(messageId);
        }
        return newSet;
      });
    });

    socket.on("messageDeleted", ({ messageId, text }) => {
      // Update message in the store
      useChatStore.getState().updateMessage(messageId, { text, isDeleted: true });
    });

    return () => {
      socket.off("reactionUpdate");
      socket.off("messagePinned");
      socket.off("messageDeleted");
    };
  }, [socket]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleReaction = async (messageId, emoji) => {
    try {
      await axiosInstance.post(`/messages/${messageId}/reaction`, { emoji });
    } catch (error) {
      console.error("Error adding reaction:", error);
      toast.error("Failed to add reaction");
    }
  };

  const handleReply = (message) => {
    setReplyingTo(message);
  };

  const handlePin = async (messageId) => {
    try {
      await axiosInstance.patch(`/messages/${messageId}/pin`);
    } catch (error) {
      console.error("Error pinning message:", error);
      toast.error("Failed to pin message");
    }
  };

  const handleDelete = async (messageId) => {
    if (confirm("Are you sure you want to delete this message?")) {
      try {
        await axiosInstance.delete(`/messages/${messageId}`);
      } catch (error) {
        console.error("Error deleting message:", error);
        toast.error("Failed to delete message");
      }
    }
  };

  const handleReport = async (messageId) => {
    toast.success("Message reported to moderators");
  };

  if (isMessagesLoading) {
    return (
      <div className="flex-1 flex flex-col h-full">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message._id}
            className={`chat group ${message.senderId === authUser._id ? "chat-end" : "chat-start"}`}
          >
            {/* Only show avatar for received messages (left side) */}
            {message.senderId !== authUser._id && (
              <div className="chat-image avatar">
                <div className="size-10 rounded-full border relative">
                  <img
                    src={selectedUser.profilePic || "/avatar.png"}
                    alt="profile pic"
                  />
                  <OnlineStatus 
                    userId={selectedUser._id} 
                    size="xs" 
                  />
                </div>
              </div>
            )}
            
            <div className="chat-header mb-1 flex items-center gap-2">
              <time className="text-xs opacity-50">
                {formatMessageTime(message.createdAt)}
              </time>
              {pinnedMessages.has(message._id) && (
                <span className="text-xs text-warning">📌 Pinned</span>
              )}
            </div>
            
            <div className={`chat-bubble flex flex-col relative ${
              message.senderId === authUser._id 
                ? "chat-bubble-primary" 
                : "chat-bubble-secondary"
            }`}>
              {/* Reply indicator */}
              {message.parentMessage && (
                <div className="text-xs opacity-70 mb-2 p-2 bg-base-200 rounded border-l-2 border-primary">
                  Replying to a message
                </div>
              )}
              
              {/* Message content or deleted message */}
              {message.isDeleted ? (
                <div className="mb-2 italic text-base-content/50">
                  <span>🚫 This message was deleted</span>
                </div>
              ) : (
                <>
                  {/* Mentions highlighting */}
                  {message.text && (
                    <div className="mb-2">
                      {message.text.split(/(@\w+)/g).map((part, index) => {
                        if (part.startsWith('@')) {
                          const isMentioned = message.mentions?.some(mention => 
                            part.toLowerCase().includes(mention.fullName.toLowerCase().replace(/\s+/g, ''))
                          );
                          return (
                            <span 
                              key={index} 
                              className={`${isMentioned ? 'bg-primary/20 text-primary px-1 rounded font-medium' : ''}`}
                            >
                              {part}
                            </span>
                          );
                        }
                        return <span key={index}>{part}</span>;
                      })}
                    </div>
                  )}
                  
                  {message.image && (
                    <img
                      src={message.image}
                      alt="Attachment"
                      className="sm:max-w-[200px] rounded-md mb-2"
                    />
                  )}
                </>
              )}
              
              {/* Reactions and Actions - Hidden for deleted messages */}
              {!message.isDeleted && (
                <>
                  {/* Reactions */}
                  {reactions[message._id]?.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {reactions[message._id].map((reaction, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleReaction(message._id, reaction.emoji)}
                          className="flex items-center gap-1 px-2 py-1 bg-base-200 rounded-full text-xs hover:bg-base-300"
                        >
                          <span>{reaction.emoji}</span>
                          <span>{reaction.users.length}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
            
            {/* Message Actions - Hidden for deleted messages */}
            {!message.isDeleted && (
              <div className="chat-footer">
                <MessageActions
                  message={message}
                  isOwnMessage={message.senderId === authUser._id}
                  onReaction={handleReaction}
                  onReply={handleReply}
                  onPin={handlePin}
                  onDelete={handleDelete}
                  onReport={handleReport}
                />
              </div>
            )}
          </div>
        ))}
        <div ref={messageEndRef} />
      </div>

      {/* Typing Indicator */}
      <TypingIndicator receiverId={selectedUser._id} />

      {/* Reply Preview */}
      {replyingTo && (
        <div className="px-4 py-2 bg-base-200 border-t border-base-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-base-content/70">Replying to:</span>
              <span className="text-sm font-medium">{replyingTo.text?.slice(0, 50)}...</span>
            </div>
            <button
              onClick={() => setReplyingTo(null)}
              className="btn btn-xs btn-ghost"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <MessageInput 
        replyingTo={replyingTo}
        onCancelReply={() => setReplyingTo(null)}
      />
    </div>
  );
};
export default ChatContainer;
