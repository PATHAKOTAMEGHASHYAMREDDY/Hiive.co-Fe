import { useEffect, useRef, useState } from "react";
import { useRoomStore } from "../store/useRoomStore";
import { useAuthStore } from "../store/useAuthStore";
import {
  Send,
  Paperclip,
  Smile,
  Pin,
  MoreVertical,
  Reply,
  Trash2,
  Volume2,
  VolumeX,
  Shield,
  AtSign,
  Hash,
} from "lucide-react";
import { formatMessageTime } from "../lib/utils";
import RoomAdminPanel from "./RoomAdminPanel";
import OnlineStatus from "./OnlineStatus";
import TypingIndicator from "./TypingIndicator";

const RoomChat = () => {
  const {
    selectedRoom,
    roomMessages,
    getRoomMessages,
    sendRoomMessage,
    addReaction,
    pinMessage,
    muteUser,
    deleteMessage,
    isLoadingMessages,
  } = useRoomStore();
  const { authUser, socket } = useAuthStore();
  const [newMessage, setNewMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(null);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [replyingTo, setReplyingTo] = useState(null);
  const [showMentionSuggestions, setShowMentionSuggestions] = useState(false);
  const [mentionSuggestions, setMentionSuggestions] = useState([]);
  const [mentionQuery, setMentionQuery] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const messageInputRef = useRef(null);
  const typingTimer = useRef(null);

  const emojis = ["👍", "❤️", "😂", "😮", "😢", "😡", "🎉", "🔥"];

  useEffect(() => {
    if (selectedRoom) {
      getRoomMessages(selectedRoom._id);
    }
  }, [selectedRoom, getRoomMessages]);

  // Join socket room when room is selected
  useEffect(() => {
    if (socket && selectedRoom) {
      socket.emit("joinRoom", selectedRoom._id);

      return () => {
        socket.emit("leaveRoom", selectedRoom._id);
      };
    }
  }, [socket, selectedRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [roomMessages]);

  useEffect(() => {
    if (!socket) {
      return;
    }

    // Define handlers outside to maintain reference for cleanup
    const handleNewRoomMessage = (message) => {
      if (selectedRoom && message.roomId === selectedRoom._id) {
        useRoomStore.getState().addRoomMessage(message);
      }
    };

    const handleTestResponse = (data) => {
      // Test response handler
    };

    const handleReactionUpdate = ({ messageId, reactions }) => {
      useRoomStore.getState().updateMessageReactions(messageId, reactions);
    };

    const handleUserJoinedRoom = ({ user, roomId }) => {
      // User joined room handler
    };

    const handleUserLeftRoom = ({ user, roomId }) => {
      // User left room handler
    };

    const handleMentioned = ({ messageId, roomName, mentionedBy, message }) => {
      // Mention handler
    };

    const handleMessageDeleted = ({ messageId, text }) => {
      useRoomStore.getState().updateDeletedMessage(messageId, text);
    };

    // Remove any existing listeners first to prevent duplicates
    socket.off("testResponse");
    socket.off("newRoomMessage");
    socket.off("reactionUpdate");
    socket.off("userJoinedRoom");
    socket.off("userLeftRoom");
    socket.off("mentioned");
    socket.off("messageDeleted");

    // Add new listeners
    socket.on("testResponse", handleTestResponse);
    socket.on("newRoomMessage", handleNewRoomMessage);
    socket.on("reactionUpdate", handleReactionUpdate);
    socket.on("userJoinedRoom", handleUserJoinedRoom);
    socket.on("userLeftRoom", handleUserLeftRoom);
    socket.on("mentioned", handleMentioned);
    socket.on("messageDeleted", handleMessageDeleted);

    return () => {
      if (socket) {
        socket.off("testResponse", handleTestResponse);
        socket.off("newRoomMessage", handleNewRoomMessage);
        socket.off("reactionUpdate", handleReactionUpdate);
        socket.off("userJoinedRoom", handleUserJoinedRoom);
        socket.off("userLeftRoom", handleUserLeftRoom);
        socket.off("mentioned", handleMentioned);
        socket.off("messageDeleted", handleMessageDeleted);
      }

      // Clear typing timer on cleanup
      if (typingTimer.current) {
        clearTimeout(typingTimer.current);
      }
    };
  }, [socket, selectedRoom]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !selectedFile) return;

    const messageData = {
      text: newMessage,
    };

    // Add reply data if replying to a message
    if (replyingTo) {
      messageData.replyTo = replyingTo._id;
    }

    // Handle different file types
    if (selectedFile) {
      if (selectedFile.type.startsWith("image/")) {
        // For images, send as image field
        messageData.image = selectedFile.data;
      } else {
        // For other files, send as file field
        messageData.file = {
          data: selectedFile.data,
          name: selectedFile.name,
          type: selectedFile.type,
          size: selectedFile.size,
        };
      }
    }

    await sendRoomMessage(selectedRoom._id, messageData);

    // Stop typing indicator
    if (socket && selectedRoom) {
      socket.emit("typing", {
        roomId: selectedRoom._id,
        isTyping: false,
      });
    }

    setNewMessage("");
    setSelectedFile(null);
    setReplyingTo(null); // Clear reply state
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedFile({
        data: reader.result,
        name: file.name,
        type: file.type,
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleReaction = async (messageId, emoji) => {
    await addReaction(messageId, emoji);
    setShowEmojiPicker(null);
  };

  // Handle mention functionality
  const handleInputChange = (e) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart || 0;
    setNewMessage(value);
    setCursorPosition(cursorPos);

    // Check for @ mentions - improved regex to handle more cases
    const textBeforeCursor = value.substring(0, cursorPos);
    const mentionMatch = textBeforeCursor.match(/@([a-zA-Z0-9_]*)$/);

    if (mentionMatch) {
      const query = mentionMatch[1].toLowerCase();
      setMentionQuery(query);

      // Filter room members based on query
      const allMembers = selectedRoom?.members || [];

      const suggestions = allMembers.filter((member) => {
        try {
          // Handle both legacy format (member._id) and new format (member.user._id)
          const memberUser = member.user || member;
          const memberId = memberUser?._id;
          const memberName = memberUser?.fullName;

          // Check if member data exists
          if (!memberName || !memberId) {
            return false;
          }

          const isNotSelf = memberId !== authUser._id;
          // If no query (just @), show all members, otherwise filter by name
          const matchesQuery =
            query === "" || memberName.toLowerCase().includes(query);
          return isNotSelf && matchesQuery;
        } catch (error) {
          console.error("Error filtering member:", error, member);
          return false;
        }
      });

      setMentionSuggestions(suggestions);
      setShowMentionSuggestions(suggestions.length > 0);
    } else {
      setShowMentionSuggestions(false);
      setMentionSuggestions([]);
      setMentionQuery("");
    }

    // Handle typing indicator
    if (socket && selectedRoom) {
      // Clear previous timer
      if (typingTimer.current) {
        clearTimeout(typingTimer.current);
      }

      // Send typing start if user is typing
      if (value.trim().length > 0) {
        socket.emit("typing", {
          roomId: selectedRoom._id,
          isTyping: true,
        });

        // Set timer to stop typing after 2 seconds of inactivity
        typingTimer.current = setTimeout(() => {
          socket.emit("typing", {
            roomId: selectedRoom._id,
            isTyping: false,
          });
        }, 2000);
      } else {
        // If input is empty, immediately stop typing
        socket.emit("typing", {
          roomId: selectedRoom._id,
          isTyping: false,
        });
      }
    }
  };

  const handleMentionSelect = (member) => {
    try {
      const textBeforeCursor = newMessage.substring(0, cursorPosition);
      const textAfterCursor = newMessage.substring(cursorPosition);

      // Find the @ symbol position
      const mentionStart = textBeforeCursor.lastIndexOf("@");
      const beforeMention = textBeforeCursor.substring(0, mentionStart);

      // Handle both legacy format (member.fullName) and new format (member.user.fullName)
      const memberUser = member.user || member;
      const memberName = memberUser?.fullName || "Unknown User";

      // Create the mention text - ensure memberName is a string
      const safeMemberName = String(memberName);
      const mentionText = `@${safeMemberName.replace(/\s+/g, "")} `;
      const newText = beforeMention + mentionText + textAfterCursor;

      setNewMessage(newText);
      setShowMentionSuggestions(false);
      setMentionSuggestions([]);
      setMentionQuery("");

      // Focus back to input and set cursor position
      setTimeout(() => {
        if (messageInputRef.current) {
          const newCursorPos = beforeMention.length + mentionText.length;
          messageInputRef.current.focus();
          messageInputRef.current.setSelectionRange(newCursorPos, newCursorPos);
        }
      }, 0);
    } catch (error) {
      console.error("Error in handleMentionSelect:", error, member);
      // Fallback: just close the suggestions
      setShowMentionSuggestions(false);
      setMentionSuggestions([]);
      setMentionQuery("");
    }
  };

  const handleKeyDown = (e) => {
    // Handle mention suggestions navigation
    if (showMentionSuggestions && mentionSuggestions.length > 0) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        // You can add keyboard navigation here if needed
        return;
      }
      if (e.key === "Tab" || e.key === "Enter") {
        e.preventDefault();
        if (mentionSuggestions.length > 0) {
          handleMentionSelect(mentionSuggestions[0]);
        }
        return;
      }
      if (e.key === "Escape") {
        setShowMentionSuggestions(false);
        return;
      }
    }

    // Cancel reply on Escape key
    if (e.key === "Escape" && replyingTo) {
      setReplyingTo(null);
    }
  };

  const isRoomOwner = selectedRoom?.owner._id === authUser._id;

  if (!selectedRoom) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 bg-base-200 rounded-full flex items-center justify-center">
            <Hash size={32} className="text-base-content/40 sm:w-10 sm:h-10" />
          </div>
          <h3 className="text-base sm:text-lg font-medium mb-2">
            Select a Study Room
          </h3>
          <p className="text-sm sm:text-base text-base-content/60">
            Choose a room to start collaborating with others
          </p>
        </div>
      </div>
    );
  }

  if (isLoadingMessages) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center">
          <span className="loading loading-spinner loading-md sm:loading-lg"></span>
          <p className="text-sm text-base-content/60 mt-2">
            Loading messages...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Room Header - Responsive */}
      <div className="p-3 sm:p-4 border-b border-base-300 bg-base-100 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-base sm:text-lg font-semibold truncate">
                # {selectedRoom.name}
              </h2>
              {isRoomOwner && (
                <span className="badge badge-accent badge-xs sm:badge-sm flex-shrink-0">
                  <span className="hidden sm:inline">Room </span>Admin
                </span>
              )}
            </div>
            <div className="text-xs sm:text-sm text-base-content/60">
              {typingUsers.length > 0 ? (
                <span className="text-primary flex items-center gap-1">
                  <span className="truncate">
                    {typingUsers.length === 1
                      ? `${typingUsers[0].user?.fullName} is typing`
                      : `${typingUsers.length} people are typing`}
                  </span>
                  <div className="flex space-x-1 ml-1 flex-shrink-0">
                    <div className="w-1 h-1 bg-primary rounded-full animate-bounce"></div>
                    <div
                      className="w-1 h-1 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-1 h-1 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </span>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                  <span>{selectedRoom.members?.length} members</span>
                  {selectedRoom.description && (
                    <>
                      <span className="hidden sm:inline">•</span>
                      <span className="truncate">
                        {selectedRoom.description}
                      </span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <div className="hidden md:block text-xs sm:text-sm text-base-content/60">
              Owner: {selectedRoom.owner.fullName}
            </div>
            {isRoomOwner && (
              <button
                onClick={() => setShowAdminPanel(true)}
                className="btn btn-xs sm:btn-sm btn-accent gap-1 sm:gap-2"
              >
                <Shield size={14} className="sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Admin Panel</span>
                <span className="sm:hidden">Admin</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Messages - Responsive */}
      <div className="flex-1 overflow-y-auto p-2 sm:p-4 space-y-3 sm:space-y-4">
        {roomMessages
          .filter(
            (message) =>
              message && message._id && (message.senderId || message.sender)
          )
          .map((message) => {
            // Handle both legacy (senderId) and new (sender) field formats
            const messageSender = message.senderId || message.sender;


            // Check if current user is mentioned
            const isCurrentUserMentioned = message.mentions?.some(
              (mention) => mention._id === authUser._id
            );

            return (
              <div
                key={message._id}
                className={`group ${
                  isCurrentUserMentioned
                    ? "bg-warning/5 border-l-4 border-l-warning pl-2 -ml-2 rounded-r"
                    : messageSender?._id === authUser._id
                    ? "bg-primary/5 rounded-r pl-2 -ml-2"
                    : ""
                }`}
              >
                <div className="flex items-start gap-2 sm:gap-3">
                  <div className="relative flex-shrink-0">
                    <img
                      src={messageSender?.profilePic || "/avatar.png"}
                      alt={messageSender?.fullName || "Unknown User"}
                      className="w-6 h-6 sm:w-8 sm:h-8 rounded-full"
                    />
                    <OnlineStatus userId={messageSender?._id} size="xs" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-medium text-xs sm:text-sm truncate">
                        {messageSender?.fullName || "Unknown User"}
                      </span>
                      <span className="text-xs text-base-content/60 flex-shrink-0">
                        {formatMessageTime(message.createdAt)}
                      </span>
                      {message.isPinned && (
                        <Pin
                          size={10}
                          className="text-warning sm:w-3 sm:h-3 flex-shrink-0"
                        />
                      )}
                    </div>

                    {message.isDeleted ? (
                      <div className="text-sm mb-2 italic text-base-content/50">
                        <span>🚫 This message was deleted</span>
                      </div>
                    ) : (
                      <>
                        {/* Reply Preview - Responsive */}
                        {message.replyTo && (
                          <div className="mb-2 p-2 bg-base-300/50 rounded border-l-2 border-l-primary">
                            <div className="text-xs text-base-content/60 mb-1">
                              Replying to{" "}
                              {message.replyTo.senderId?.fullName ||
                                "Unknown User"}
                            </div>
                            <div className="text-xs text-base-content/80 truncate">
                              {message.replyTo.text ||
                                (message.replyTo.image
                                  ? "📷 Image"
                                  : message.replyTo.file
                                  ? "📎 File"
                                  : "Message")}
                            </div>
                          </div>
                        )}

                        {message.text && (
                          <div className="text-xs sm:text-sm mb-2 break-words">
                            {message.text
                              .split(/(@\w+)/g)
                              .map((part, index) => {
                                if (part.startsWith("@")) {
                                  const username = part.slice(1).toLowerCase();
                                  const mentionedUser = message.mentions?.find(
                                    (mention) => {
                                      // Handle both legacy format and new format
                                      const userName =
                                        mention.fullName ||
                                        mention.user?.fullName ||
                                        "";
                                      return (
                                        userName
                                          .toLowerCase()
                                          .replace(/\s+/g, "") === username
                                      );
                                    }
                                  );
                                  const isCurrentUserMentioned =
                                    mentionedUser?._id === authUser._id;

                                  return (
                                    <span
                                      key={index}
                                      className={`${
                                        mentionedUser
                                          ? `${
                                              isCurrentUserMentioned
                                                ? "bg-warning/20 text-warning border border-warning/30"
                                                : "bg-primary/20 text-primary border border-primary/30"
                                            } px-2 py-0.5 rounded-full font-medium text-xs`
                                          : "text-base-content/70"
                                      }`}
                                      title={
                                        mentionedUser
                                          ? `Mentioned: ${
                                              mentionedUser.fullName ||
                                              mentionedUser.user?.fullName
                                            }`
                                          : undefined
                                      }
                                    >
                                      {mentionedUser
                                        ? `@${
                                            mentionedUser.fullName ||
                                            mentionedUser.user?.fullName
                                          }`
                                        : part}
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
                            alt="Shared image"
                            className="max-w-full sm:max-w-xs rounded-lg mb-2 cursor-pointer"
                            onClick={() => window.open(message.image, "_blank")}
                          />
                        )}

                        {message.file &&
                          (message.file.name ||
                            message.file.originalName ||
                            message.file.cloudinaryUrl) && (
                            <div className="flex items-center gap-2 p-2 bg-base-200 rounded-lg mb-2 max-w-full sm:max-w-xs">
                              <Paperclip size={14} className="flex-shrink-0" />
                              <span className="text-xs sm:text-sm truncate">
                                {message.file.name ||
                                  message.file.originalName ||
                                  "File"}
                              </span>
                            </div>
                          )}
                      </>
                    )}

                    {/* Reactions and Actions - Hidden for deleted messages */}
                    {!message.isDeleted && (
                      <>
                        {/* Reactions - Responsive */}
                        {message.reactions?.length > 0 && (
                          <div className="flex gap-1 mb-2 flex-wrap">
                            {message.reactions.map((reaction, idx) => (
                              <button
                                key={idx}
                                onClick={() =>
                                  handleReaction(message._id, reaction.emoji)
                                }
                                className="flex items-center gap-1 px-2 py-1 bg-base-200 rounded-full text-xs hover:bg-base-300 transition-colors"
                              >
                                <span>{reaction.emoji}</span>
                                <span>{reaction.users.length}</span>
                              </button>
                            ))}
                          </div>
                        )}

                        {/* Message Actions - Responsive */}
                        <div className="opacity-0 group-hover:opacity-100 sm:opacity-100 transition-opacity flex items-center gap-1 sm:gap-2">
                          <button
                            onClick={() => setShowEmojiPicker(message._id)}
                            className="btn btn-xs btn-ghost p-1"
                            title="Add reaction"
                          >
                            <Smile size={12} />
                          </button>

                          <button
                            onClick={() => {
                              setReplyingTo(message);
                            }}
                            className="btn btn-xs btn-ghost p-1"
                            title={`Reply to ${messageSender?.fullName}`}
                          >
                            <Reply size={12} />
                          </button>

                          {isRoomOwner && (
                            <>
                              <button
                                onClick={() =>
                                  pinMessage(selectedRoom._id, message._id)
                                }
                                className="btn btn-xs btn-ghost p-1"
                                title="Pin message"
                              >
                                <Pin size={12} />
                              </button>
                              <button
                                onClick={() => deleteMessage(message._id)}
                                className="btn btn-xs btn-ghost text-error p-1"
                                title="Delete message"
                              >
                                <Trash2 size={12} />
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}

                    {/* Emoji Picker - Hidden for deleted messages */}
                    {!message.isDeleted && showEmojiPicker === message._id && (
                      <div className="flex gap-1 mt-2 p-2 bg-base-200 rounded-lg">
                        {emojis.map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => handleReaction(message._id, emoji)}
                            className="hover:bg-base-300 p-1 rounded"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      <TypingIndicator roomId={selectedRoom._id} />

      {/* Message Input - Responsive */}
      <div className="p-2 sm:p-4 border-t border-base-300 flex-shrink-0 bg-base-100">
        {/* Mention Help Text */}
        {showMentionSuggestions && (
          <div className="text-xs text-base-content/60 mb-2 flex items-center gap-1">
            <AtSign size={12} />
            Type to search members, press Tab or Enter to select
          </div>
        )}

        {/* Debug: Show current reply state */}
        {replyingTo && (
          <div className="text-xs text-blue-500 mb-2">
            DEBUG: Currently replying to message ID: {replyingTo._id}
          </div>
        )}
        {/* Reply Preview - Responsive */}
        {replyingTo && (
          <div className="mb-2 p-2 sm:p-3 bg-base-200 rounded-lg border-l-4 border-l-primary">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-base-content/60 truncate">
                Replying to{" "}
                {(replyingTo.senderId || replyingTo.sender)?.fullName ||
                  "Unknown User"}
              </span>
              <button
                onClick={() => {
                  setReplyingTo(null);
                }}
                className="btn btn-xs btn-ghost flex-shrink-0 ml-2"
              >
                ×
              </button>
            </div>
            <div className="text-xs sm:text-sm text-base-content/80 truncate">
              {replyingTo.text ||
                (replyingTo.image
                  ? "📷 Image"
                  : replyingTo.file
                  ? "📎 File"
                  : "Message")}
            </div>
          </div>
        )}

        {selectedFile && (
          <div className="mb-2 p-2 bg-base-200 rounded-lg flex items-center justify-between">
            <span className="text-xs sm:text-sm truncate">
              {selectedFile.name}
            </span>
            <button
              onClick={() => setSelectedFile(null)}
              className="btn btn-xs btn-ghost flex-shrink-0 ml-2"
            >
              ×
            </button>
          </div>
        )}

        <form onSubmit={handleSendMessage} className="flex gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn btn-ghost btn-xs sm:btn-sm p-1 sm:p-2"
            title="Attach file"
          >
            <Paperclip size={14} className="sm:w-4 sm:h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();

              const input = messageInputRef.current;
              if (input) {
                const cursorPos = input.selectionStart || 0;
                const textBefore = newMessage.substring(0, cursorPos);
                const textAfter = newMessage.substring(cursorPos);
                const newText = textBefore + "@" + textAfter;
                setNewMessage(newText);

                // Focus and set cursor after @
                setTimeout(() => {
                  input.focus();
                  input.setSelectionRange(cursorPos + 1, cursorPos + 1);
                  // Trigger mention suggestions
                  handleInputChange({
                    target: {
                      value: newText,
                      selectionStart: cursorPos + 1,
                    },
                  });
                }, 0);
              }
            }}
            className="btn btn-ghost btn-xs sm:btn-sm p-1 sm:p-2"
            title="Mention someone (@)"
          >
            <AtSign size={14} className="sm:w-4 sm:h-4" />
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*,.pdf,.doc,.docx,.txt"
          />

          <div className="relative flex-1">
            <input
              ref={messageInputRef}
              type="text"
              value={newMessage}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onClick={(e) => {
                // Update cursor position on click
                setCursorPosition(e.target.selectionStart || 0);
              }}
              onBlur={() => {
                // Delay hiding suggestions to allow clicking
                setTimeout(() => {
                  setShowMentionSuggestions(false);
                }, 300);

                // Stop typing when input loses focus
                if (socket && selectedRoom) {
                  socket.emit("typing", {
                    roomId: selectedRoom._id,
                    isTyping: false,
                  });
                }
              }}
              onFocus={() => {
                // Re-check for mentions when focusing
                const cursorPos = messageInputRef.current?.selectionStart || 0;
                setCursorPosition(cursorPos);
                const textBeforeCursor = newMessage.substring(0, cursorPos);
                const mentionMatch = textBeforeCursor.match(/@(\w*)$/);

                if (mentionMatch && mentionSuggestions.length > 0) {
                  setShowMentionSuggestions(true);
                }
              }}
              placeholder={
                replyingTo
                  ? `Reply to ${
                      (replyingTo.senderId || replyingTo.sender)?.fullName ||
                      "Unknown User"
                    }...`
                  : `Message # ${selectedRoom.name}${
                      window.innerWidth > 640 ? " • Type @ to mention" : ""
                    }`
              }
              className="input input-bordered w-full text-sm sm:text-base"
            />

            {/* Mention Suggestions Dropdown - Responsive */}
            {showMentionSuggestions && (
              <div className="absolute bottom-full left-0 right-0 mb-2 bg-base-100 border border-base-300 rounded-lg shadow-lg max-h-32 sm:max-h-48 overflow-y-auto z-50">
                <div className="p-2 text-xs text-base-content/60 border-b border-base-300">
                  Mention someone ({mentionSuggestions.length} found)
                </div>
                {mentionSuggestions.length > 0 ? (
                  mentionSuggestions
                    .map((member, index) => {
                      try {
                        // Handle both legacy format (member) and new format (member.user)
                        const memberUser = member.user || member;
                        const memberName =
                          memberUser?.fullName || "Unknown User";
                        const memberPic =
                          memberUser?.profilePic || "/avatar.png";
                        const memberId = memberUser?._id || `member-${index}`;

                        // Ensure memberName is a string for replace operation
                        const safeMemberName = String(memberName);

                        return (
                          <button
                            key={memberId}
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleMentionSelect(member);
                            }}
                            className="w-full flex items-center gap-2 sm:gap-3 p-2 sm:p-3 hover:bg-base-200 transition-colors text-left"
                          >
                            <img
                              src={memberPic}
                              alt={safeMemberName}
                              className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex-shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-xs sm:text-sm truncate">
                                {safeMemberName}
                              </div>
                              <div className="text-xs text-base-content/60 truncate">
                                @
                                {safeMemberName
                                  .replace(/\s+/g, "")
                                  .toLowerCase()}
                              </div>
                            </div>
                          </button>
                        );
                      } catch (error) {
                        console.error(
                          "Error rendering mention suggestion:",
                          error,
                          member
                        );
                        return null;
                      }
                    })
                    .filter(Boolean)
                ) : (
                  <div className="p-3 text-sm text-base-content/60">
                    No members found
                  </div>
                )}
              </div>
            )}

            {/* Debug: Show mention state */}
            {process.env.NODE_ENV === "development" && (
              <div className="absolute top-full left-0 text-xs text-blue-500 bg-blue-50 p-1 rounded mt-1 z-50">
                Debug: showSuggestions={showMentionSuggestions.toString()},
                suggestions={mentionSuggestions.length}, query="{mentionQuery}"
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-xs sm:btn-sm p-1 sm:p-2"
          >
            <Send size={14} className="sm:w-4 sm:h-4" />
          </button>
        </form>
      </div>

      {/* Admin Panel Modal */}
      {showAdminPanel && (
        <RoomAdminPanel
          room={selectedRoom}
          onClose={() => setShowAdminPanel(false)}
        />
      )}
    </div>
  );
};

export default RoomChat;
