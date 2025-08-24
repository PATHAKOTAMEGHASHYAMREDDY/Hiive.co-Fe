import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { useRoomStore } from "../store/useRoomStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import { Users, Hash, Plus, Search, Lock } from "lucide-react";

const Sidebar = ({ onClose }) => {
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading } =
    useChatStore();
  const { 
    rooms, 
    availableRooms, 
    getRooms, 
    getAvailableRooms,
    setSelectedRoom, 
    selectedRoom, 
    createRoom, 
    joinRoom,
    isLoadingRooms 
  } = useRoomStore();

  const { onlineUsers, authUser } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [activeTab, setActiveTab] = useState("contacts");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBrowseModal, setShowBrowseModal] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: "",
    description: "",
    isPrivate: false
  });

  useEffect(() => {
    getUsers();
    getRooms();
    getAvailableRooms();
  }, [getUsers, getRooms, getAvailableRooms]);

  const filteredUsers = showOnlineOnly
    ? (users || []).filter((user) => onlineUsers.includes(String(user._id)))
    : (users || []);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoom.name.trim()) return;
    
    const room = await createRoom(newRoom);
    if (room) {
      setShowCreateModal(false);
      setNewRoom({ name: "", description: "", isPrivate: false });
    }
  };

  const handleJoinRoom = async (roomId) => {
    const room = await joinRoom(roomId);
    if (room) {
      setSelectedRoom(room);
      setShowBrowseModal(false);
    }
  };

  if (isUsersLoading || isLoadingRooms) return <SidebarSkeleton />;

  return (
    <aside className="h-full w-72 lg:w-72 border-r border-base-300 flex flex-col transition-all duration-200 bg-base-100">
      <div className="border-b border-base-300 w-full p-5">
        {/* Tab Navigation */}
        <div className="tabs tabs-boxed mb-3">
          <button 
            className={`tab tab-sm flex-1 ${activeTab === "contacts" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("contacts")}
          >
            <Users className="size-4 mr-1" />
            <span>Contacts</span>
          </button>
          <button 
            className={`tab tab-sm flex-1 ${activeTab === "rooms" ? "tab-active" : ""}`}
            onClick={() => setActiveTab("rooms")}
          >
            <Hash className="size-4 mr-1" />
            <span>Rooms</span>
          </button>
        </div>

        {/* Contacts Header */}
        {activeTab === "contacts" && (
          <div className="flex items-center gap-2">
            <label className="cursor-pointer flex items-center gap-2">
              <input
                type="checkbox"
                checked={showOnlineOnly}
                onChange={(e) => setShowOnlineOnly(e.target.checked)}
                className="checkbox checkbox-sm"
              />
              <span className="text-sm">Show online only</span>
            </label>
            <span className="text-xs text-zinc-500">
              ({onlineUsers.length - 1} online)
            </span>
          </div>
        )}

        {/* Study Rooms Header */}
        {activeTab === "rooms" && (
          <div className="flex gap-2">
            <button
              onClick={() => setShowBrowseModal(true)}
              className="btn btn-outline btn-sm flex-1"
            >
              <Search size={14} />
              <span>Browse</span>
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary btn-sm flex-1"
            >
              <Plus size={14} />
              <span>Create</span>
            </button>
          </div>
        )}
      </div>

      <div className="overflow-y-auto w-full py-3 flex-1">
        {/* Contacts Tab Content */}
        {activeTab === "contacts" && (
          <>
            {filteredUsers.map((user) => (
              <button
                key={user._id}
                onClick={() => {
                  setSelectedUser(user);
                  setSelectedRoom(null); // Clear room selection
                  onClose?.(); // Close sidebar on mobile
                }}
                className={`
                  w-full p-3 flex items-center gap-3
                  hover:bg-base-300 transition-colors
                  ${
                    selectedUser?._id === user._id
                      ? "bg-base-300 ring-1 ring-base-300"
                      : ""
                  }
                `}
              >
                <div className="relative mx-0">
                  <img
                    src={user.profilePic || "/avatar.png"}
                    alt={user.name}
                    className="size-12 object-cover rounded-full"
                  />
                  {onlineUsers.includes(String(user._id)) && (
                    <span
                      className="absolute bottom-0 right-0 size-3 bg-green-500 
                      rounded-full ring-2 ring-zinc-900"
                    />
                  )}
                </div>

                {/* User info */}
                <div className="block text-left min-w-0">
                  <div className="font-medium truncate">{user.fullName}</div>
                  <div className="text-sm text-zinc-400">
                    {onlineUsers.includes(String(user._id)) ? "Online" : "Offline"}
                  </div>
                </div>
              </button>
            ))}

            {filteredUsers.length === 0 && (
              <div className="text-center text-zinc-500 py-4">No online users</div>
            )}
          </>
        )}

        {/* Study Rooms Tab Content */}
        {activeTab === "rooms" && (
          <>
            {(rooms || []).length === 0 ? (
              <div className="p-4 text-center text-zinc-500">
                <Hash size={48} className="mx-auto mb-2 opacity-50" />
                <p className="mb-2">No study rooms yet</p>
                <p className="text-sm opacity-75">Create your first room to get started!</p>
              </div>
            ) : (
              <div className="px-2">
                {(rooms || []).map((room) => (
                  <div
                    key={room._id}
                    onClick={() => {
                      setSelectedRoom(room);
                      setSelectedUser(null); // Clear user selection
                      onClose?.(); // Close sidebar on mobile
                    }}
                    className={`p-3 rounded-lg cursor-pointer transition-colors mb-2 ${
                      selectedRoom?._id === room._id
                        ? "bg-base-300 ring-1 ring-base-300"
                        : "hover:bg-base-200"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 mx-0">
                        {room.isPrivate ? (
                          <Lock size={20} className="text-warning" />
                        ) : (
                          <Hash size={20} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 block">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium truncate">{room.name}</h3>
                          {room.owner._id === authUser._id && (
                            <span className="badge badge-xs badge-accent">Admin</span>
                          )}
                        </div>
                        {room.description && (
                          <p className="text-sm opacity-70 truncate">{room.description}</p>
                        )}
                        <div className="flex items-center gap-1 mt-1">
                          <Users size={12} />
                          <span className="text-xs">{room.members?.length || 0} members</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Browse Rooms Modal */}
      {showBrowseModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-3xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-info/10 rounded-lg">
                <Search size={24} className="text-info" />
              </div>
              <div>
                <h3 className="font-bold text-xl">Browse Available Study Rooms</h3>
                <p className="text-sm text-base-content/60">Discover and join public study rooms created by others</p>
              </div>
            </div>
            
            {(availableRooms || []).length === 0 ? (
              <div className="text-center py-12 text-base-content/60">
                <div className="bg-base-200 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                  <Search size={32} className="opacity-50" />
                </div>
                <h4 className="font-semibold text-lg mb-2">No available rooms to join</h4>
                <p className="text-sm">All public rooms are already joined, or no public rooms exist yet!</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {(availableRooms || []).map((room) => (
                  <div key={room._id} className="p-5 border-2 border-base-200 rounded-xl hover:border-primary/30 hover:shadow-md transition-all duration-200 bg-white">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <Hash size={18} className="text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-lg">{room.name}</h4>
                            {room.isPrivate && <Lock size={14} className="text-warning inline ml-2" />}
                          </div>
                        </div>
                        {room.description && (
                          <p className="text-sm text-base-content/70 mb-3 ml-12">{room.description}</p>
                        )}
                        <div className="flex items-center gap-6 text-sm text-base-content/60 ml-12">
                          <span className="flex items-center gap-2">
                            <Users size={14} />
                            <span className="font-medium">{room.members?.length || 0}</span>
                            <span>member{room.members?.length !== 1 ? 's' : ''}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span>Owner:</span>
                            <span className="font-medium text-base-content/80">{room.owner.fullName}</span>
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleJoinRoom(room._id)}
                        className="btn btn-primary btn-sm gap-2 hover:btn-primary-focus transition-all duration-200"
                      >
                        <Plus size={16} />
                        Join Room
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="modal-action mt-6">
              <button
                onClick={() => setShowBrowseModal(false)}
                className="btn btn-outline"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">Create Study Room</h3>
            <form onSubmit={handleCreateRoom}>
              <div className="form-control mb-4">
                <label className="label">
                  <span className="label-text">Room Name *</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Math Study Group"
                  className="input input-bordered"
                  value={newRoom.name}
                  onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                  required
                />
              </div>
              
              <div className="form-control mb-4">
                <label className="label">
                  <span className="label-text">Description</span>
                </label>
                <textarea
                  placeholder="What's this room about?"
                  className="textarea textarea-bordered"
                  value={newRoom.description}
                  onChange={(e) => setNewRoom({ ...newRoom, description: e.target.value })}
                />
              </div>

              <div className="form-control mb-6">
                <label className="label cursor-pointer">
                  <span className="label-text">Private Room</span>
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={newRoom.isPrivate}
                    onChange={(e) => setNewRoom({ ...newRoom, isPrivate: e.target.checked })}
                  />
                </label>
              </div>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </aside>
  );
};
export default Sidebar;
