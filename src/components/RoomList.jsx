import { useEffect, useState } from "react";
import { useRoomStore } from "../store/useRoomStore";
import { useAuthStore } from "../store/useAuthStore";
import { Users, Plus, Hash, Lock, Search } from "lucide-react";
import OnlineStatus from "./OnlineStatus";

const RoomList = ({ onClose }) => {
  const {
    rooms,
    availableRooms,
    getRooms,
    getAvailableRooms,
    setSelectedRoom,
    selectedRoom,
    createRoom,
    joinRoom,
    isLoadingRooms,
    isLoadingAvailableRooms,
  } = useRoomStore();
  const { authUser } = useAuthStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBrowseModal, setShowBrowseModal] = useState(false);
  const [activeTab, setActiveTab] = useState("my-rooms");
  const [newRoom, setNewRoom] = useState({
    name: "",
    description: "",
    isPrivate: false,
  });

  useEffect(() => {
    getRooms();
    getAvailableRooms();
  }, [getRooms, getAvailableRooms]);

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
      onClose?.(); // Close sidebar on mobile
    }
  };

  if (isLoadingRooms) {
    return (
      <div className="w-80 border-r border-base-300 flex items-center justify-center">
        <span className="loading loading-spinner loading-md"></span>
      </div>
    );
  }

  return (
    <div className="w-80 border-r border-base-300 flex flex-col bg-base-100 h-full">
      {/* Header - Responsive */}
      <div className="p-3 sm:p-4 border-b border-base-300">
        <h2 className="text-base sm:text-lg font-semibold mb-3">Study Rooms</h2>

        {/* Action Buttons - Responsive */}
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setShowBrowseModal(true)}
            className="btn btn-outline btn-xs sm:btn-sm flex-1"
          >
            <Search size={12} className="sm:w-3.5 sm:h-3.5" />
            <span className="text-xs sm:text-sm">Browse</span>
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn btn-primary btn-xs sm:btn-sm flex-1"
          >
            <Plus size={12} className="sm:w-3.5 sm:h-3.5" />
            <span className="text-xs sm:text-sm">Create</span>
          </button>
        </div>

        {/* Tabs - Responsive */}
        <div className="tabs tabs-boxed">
          <button
            className={`tab tab-xs sm:tab-sm flex-1 text-xs sm:text-sm ${
              activeTab === "my-rooms" ? "tab-active" : ""
            }`}
            onClick={() => setActiveTab("my-rooms")}
          >
            My Rooms ({rooms.length})
          </button>
        </div>
      </div>

      {/* Room List */}
      <div className="flex-1 overflow-y-auto">
        {rooms.length === 0 ? (
          <div className="p-3 sm:p-4 text-center text-base-content/60">
            <Hash
              size={32}
              className="sm:w-12 sm:h-12 mx-auto mb-2 opacity-50"
            />
            <p className="mb-2 text-sm sm:text-base">No study rooms yet</p>
            <p className="text-xs sm:text-sm opacity-75">
              Create your first room to get started!
            </p>
          </div>
        ) : (
          <div className="p-1 sm:p-2">
            {rooms.map((room) => (
              <div
                key={room._id}
                onClick={() => {
                  setSelectedRoom(room);
                  onClose?.(); // Close sidebar on mobile
                }}
                className={`p-2 sm:p-3 rounded-lg cursor-pointer transition-colors mb-2 ${
                  selectedRoom?._id === room._id
                    ? "bg-base-300 ring-1 ring-base-300"
                    : "hover:bg-base-200"
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex-shrink-0">
                    {room.isPrivate ? (
                      <Lock size={16} className="text-warning sm:w-5 sm:h-5" />
                    ) : (
                      <Hash size={16} className="sm:w-5 sm:h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium truncate text-sm sm:text-base">
                        {room.name}
                      </h3>
                      {room.owner._id === authUser._id && (
                        <span className="badge badge-xs badge-accent">
                          Admin
                        </span>
                      )}
                    </div>
                    {room.description && (
                      <p className="text-xs sm:text-sm opacity-70 truncate">
                        {room.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1 mt-1 text-xs">
                      <Users size={10} className="sm:w-3 sm:h-3" />
                      <span>{room.members?.length || 0} members</span>
                      <span className="opacity-50 hidden sm:inline">
                        • Owner: {room.owner.fullName}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Browse Rooms Modal - Responsive */}
      {showBrowseModal && (
        <div className="modal modal-open">
          <div className="modal-box max-w-3xl mx-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-info/10 rounded-lg">
                <Search size={24} className="text-info" />
              </div>
              <div>
                <h3 className="font-bold text-xl">
                  Browse Available Study Rooms
                </h3>
                <p className="text-sm text-base-content/60">
                  Discover and join public study rooms created by others
                </p>
              </div>
            </div>

            {isLoadingAvailableRooms ? (
              <div className="flex flex-col items-center justify-center py-12">
                <span className="loading loading-spinner loading-lg text-primary"></span>
                <p className="mt-4 text-base-content/60">
                  Loading available rooms...
                </p>
              </div>
            ) : availableRooms.length === 0 ? (
              <div className="text-center py-12 text-base-content/60">
                <div className="bg-base-200 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-4">
                  <Search size={32} className="opacity-50" />
                </div>
                <h4 className="font-semibold text-lg mb-2">
                  No available rooms to join
                </h4>
                <p className="text-sm">
                  All public rooms are already joined, or no public rooms exist
                  yet!
                </p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {availableRooms.map((room) => (
                  <div
                    key={room._id}
                    className="p-5 border-2 border-base-200 rounded-xl hover:border-primary/30 hover:shadow-md transition-all duration-200 bg-white"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <Hash size={18} className="text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-lg">
                              {room.name}
                            </h4>
                            {room.isPrivate && (
                              <Lock
                                size={14}
                                className="text-warning inline ml-2"
                              />
                            )}
                          </div>
                        </div>
                        {room.description && (
                          <p className="text-sm text-base-content/70 mb-3 ml-12">
                            {room.description}
                          </p>
                        )}
                        <div className="flex items-center gap-6 text-sm text-base-content/60 ml-12">
                          <span className="flex items-center gap-2">
                            <Users size={14} />
                            <span className="font-medium">
                              {room.members?.length || 0}
                            </span>
                            <span>
                              member{room.members?.length !== 1 ? "s" : ""}
                            </span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span>Owner:</span>
                            <span className="font-medium text-base-content/80">
                              {room.owner.fullName}
                            </span>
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

      {/* Create Room Modal - Responsive */}
      {showCreateModal && (
        <div className="modal modal-open">
          <div className="modal-box mx-4">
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
                  onChange={(e) =>
                    setNewRoom({ ...newRoom, name: e.target.value })
                  }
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
                  onChange={(e) =>
                    setNewRoom({ ...newRoom, description: e.target.value })
                  }
                />
              </div>

              <div className="form-control mb-6">
                <label className="label cursor-pointer">
                  <span className="label-text">Private Room</span>
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={newRoom.isPrivate}
                    onChange={(e) =>
                      setNewRoom({ ...newRoom, isPrivate: e.target.checked })
                    }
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
    </div>
  );
};

export default RoomList;
