import { useState } from "react";
import { 
  Smile, 
  Reply, 
  Pin, 
  Trash2, 
  MoreVertical,
  Copy,
  Flag,
  Forward
} from "lucide-react";

const MessageActions = ({ 
  message, 
  isRoomOwner = false, 
  isOwnMessage = false,
  onReaction,
  onReply,
  onPin,
  onDelete,
  onReport
}) => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMoreActions, setShowMoreActions] = useState(false);

  const emojis = ["👍", "❤️", "😂", "😮", "😢", "😡", "🎉", "🔥"];

  const handleCopyMessage = () => {
    if (message.text) {
      navigator.clipboard.writeText(message.text);
      setShowMoreActions(false);
    }
  };

  const handleReaction = (emoji) => {
    onReaction(message._id, emoji);
    setShowEmojiPicker(false);
  };

  return (
    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
      {/* Emoji Reaction */}
      <div className="relative">
        <button
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="btn btn-xs btn-ghost hover:bg-base-300"
          title="Add reaction"
        >
          <Smile size={14} />
        </button>
        
        {showEmojiPicker && (
          <div className="absolute bottom-full left-0 mb-2 bg-base-100 border border-base-300 rounded-lg p-2 shadow-lg z-10">
            <div className="flex gap-1">
              {emojis.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleReaction(emoji)}
                  className="hover:bg-base-200 p-1 rounded text-lg"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reply */}
      <button
        onClick={() => onReply(message)}
        className="btn btn-xs btn-ghost hover:bg-base-300"
        title="Reply"
      >
        <Reply size={14} />
      </button>

      {/* Pin (Room owner only) */}
      {isRoomOwner && (
        <button
          onClick={() => onPin(message._id)}
          className={`btn btn-xs btn-ghost hover:bg-base-300 ${
            message.isPinned ? 'text-warning' : ''
          }`}
          title={message.isPinned ? "Unpin message" : "Pin message"}
        >
          <Pin size={14} />
        </button>
      )}

      {/* More Actions */}
      <div className="relative">
        <button
          onClick={() => setShowMoreActions(!showMoreActions)}
          className="btn btn-xs btn-ghost hover:bg-base-300"
          title="More actions"
        >
          <MoreVertical size={14} />
        </button>

        {showMoreActions && (
          <div className="absolute bottom-full right-0 mb-2 bg-base-100 border border-base-300 rounded-lg shadow-lg z-10 min-w-32">
            <div className="py-1">
              <button
                onClick={handleCopyMessage}
                className="w-full px-3 py-2 text-left text-sm hover:bg-base-200 flex items-center gap-2"
              >
                <Copy size={14} />
                Copy text
              </button>
              
              {!isOwnMessage && (
                <button
                  onClick={() => {
                    onReport(message._id);
                    setShowMoreActions(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-base-200 flex items-center gap-2 text-warning"
                >
                  <Flag size={14} />
                  Report
                </button>
              )}
              
              {(isRoomOwner || isOwnMessage) && (
                <button
                  onClick={() => {
                    onDelete(message._id);
                    setShowMoreActions(false);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-base-200 flex items-center gap-2 text-error"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageActions;