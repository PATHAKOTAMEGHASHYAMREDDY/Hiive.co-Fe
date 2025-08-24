import { useState, useEffect } from "react";
import { useRoomStore } from "../store/useRoomStore";
import { Shield, UserX, Pin, Trash2, Settings } from "lucide-react";

const RoomAdminPanel = ({ room, onClose }) => {
  const { muteUser, deleteMessage, pinMessage, roomMessages } = useRoomStore();
  const [activeTab, setActiveTab] = useState("members");
  const [pinnedMessagesData, setPinnedMessagesData] = useState([]);

  console.log("🔧 Room Admin Panel - Room data:", room);
  console.log("🔧 Room members:", room.members);
  console.log("🔧 Muted users:", room.mutedUsers);
  console.log("🔧 Pinned messages:", room.pinnedMessages);

  // Get actual pinned message content
  useEffect(() => {
    if (room.pinnedMessages && room.pinnedMessages.length > 0) {
      const pinnedData = room.pinnedMessages.map(messageId => {
        const message = roomMessages.find(msg => msg._id === messageId);
        return message || { _id: messageId, text: "Message not found", senderId: { fullName: "Unknown" } };
      });
      setPinnedMessagesData(pinnedData);
    } else {
      setPinnedMessagesData([]);
    }
  }, [room.pinnedMessages, roomMessages]);

  const handleMuteUser = async (userId) => {
    console.log("🔇 Attempting to mute user:", userId);
    try {
      await muteUser(room._id, userId);
      console.log("✅ Mute action completed");
    } catch (error) {
      console.error("❌ Mute action failed:", error);
    }
  };

  const handleUnpinMessage = async (messageId) => {
    console.log("📌 Attempting to unpin message:", messageId);
    try {
      await pinMessage(room._id, messageId);
      console.log("✅ Unpin action completed");
    } catch (error) {
      console.error("❌ Unpin action failed:", error);
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Shield size={20} />
            Room Admin Panel
          </h3>
          <button onClick={onClose} className="btn btn-sm btn-ghost">×</button>
        </div>

        {/* Tabs */}
        <div className="tabs tabs-bordered mb-4">
          <button 
            className={`tab ${activeTab === "members" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("members")}
          >
            Members
          </button>
          <button 
            className={`tab ${activeTab === "settings" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("settings")}
          >
            Settings
          </button>
          <button 
            className={`tab ${activeTab === "pinned" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("pinned")}
          >
            Pinned Messages
          </button>
        </div>

        {/* Members Tab */}
        {activeTab === "members" && (
          <div className="space-y-3">
            <h4 className="font-semibold">Room Members ({room.members?.length})</h4>
            {room.members?.map((member) => {
              // Handle both legacy format (member) and new format (member.user)
              const memberUser = member.user || member;
              const memberId = memberUser?._id;
              const memberName = memberUser?.fullName || 'Unknown User';
              const memberEmail = memberUser?.email || '';
              const memberPic = memberUser?.profilePic || "/avatar.png";
              
              return (
                <div key={memberId || member._id} className="flex items-center justify-between p-3 bg-base-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <img
                      src={memberPic}
                      alt={memberName}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{memberName}</p>
                      <p className="text-sm text-base-content/60">{memberEmail}</p>
                    </div>
                    {memberId === room.owner._id && (
                      <span className="badge badge-accent badge-sm">Owner</span>
                    )}
                    {room.mutedUsers?.includes(memberId) && (
                      <span className="badge badge-warning badge-sm">Muted</span>
                    )}
                  </div>
                  
                  {memberId !== room.owner._id && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleMuteUser(memberId)}
                        className={`btn btn-xs ${
                          room.mutedUsers?.includes(memberId) 
                            ? "btn-success" 
                            : "btn-warning"
                        }`}
                      >
                        <UserX size={12} />
                        {room.mutedUsers?.includes(memberId) ? "Unmute" : "Mute"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="space-y-4">
            <h4 className="font-semibold">Room Settings</h4>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Room Name</span>
              </label>
              <input
                type="text"
                value={room.name}
                className="input input-bordered"
                readOnly
              />
            </div>
            <div className="form-control">
              <label className="label">
                <span className="label-text">Description</span>
              </label>
              <textarea
                value={room.description}
                className="textarea textarea-bordered"
                readOnly
              />
            </div>
            <div className="form-control">
              <label className="label cursor-pointer">
                <span className="label-text">Private Room</span>
                <input
                  type="checkbox"
                  checked={room.isPrivate}
                  className="checkbox"
                  disabled
                />
              </label>
            </div>
            <div className="alert alert-info">
              <Settings size={16} />
              <span>Room editing features coming soon!</span>
            </div>
          </div>
        )}

        {/* Pinned Messages Tab */}
        {activeTab === "pinned" && (
          <div className="space-y-3">
            <h4 className="font-semibold">Pinned Messages ({pinnedMessagesData.length})</h4>
            {pinnedMessagesData.length === 0 ? (
              <div className="text-center py-8 text-base-content/60">
                <Pin size={32} className="mx-auto mb-2 opacity-50" />
                <p>No pinned messages yet</p>
                <p className="text-xs mt-2">Pin messages in the chat to see them here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pinnedMessagesData.map((message) => {
                  const messageSender = message.senderId || message.sender;
                  return (
                    <div key={message._id} className="p-4 bg-base-200 rounded-lg border-l-4 border-l-warning">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Pin size={14} className="text-warning" />
                            <span className="text-sm font-medium">
                              {messageSender?.fullName || "Unknown User"}
                            </span>
                            <span className="text-xs text-base-content/60">
                              {message.createdAt ? new Date(message.createdAt).toLocaleString() : ""}
                            </span>
                          </div>
                          <div className="text-sm">
                            {message.text || message.content || (
                              message.image ? "📷 Image" : 
                              message.file ? "📎 File" : 
                              "Message content unavailable"
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleUnpinMessage(message._id)}
                          className="btn btn-xs btn-ghost text-error ml-2"
                          title="Unpin message"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="modal-action">
          <button onClick={onClose} className="btn">Close</button>
        </div>
      </div>
    </div>
  );
};

export default RoomAdminPanel;