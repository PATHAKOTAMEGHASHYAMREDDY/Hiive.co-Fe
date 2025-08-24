import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";

export const useRoomStore = create((set, get) => ({
  rooms: [],
  availableRooms: [],
  selectedRoom: null,
  roomMessages: [],
  isCreatingRoom: false,
  isLoadingRooms: false,
  isLoadingAvailableRooms: false,
  isLoadingMessages: false,

  createRoom: async (roomData) => {
    set({ isCreatingRoom: true });
    try {
      const res = await axiosInstance.post("/rooms/create", roomData);
      set((state) => ({ rooms: [res.data, ...state.rooms] }));
      toast.success("Study room created successfully!");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create room");
    } finally {
      set({ isCreatingRoom: false });
    }
  },

  getRooms: async () => {
    set({ isLoadingRooms: true });
    try {
      const res = await axiosInstance.get("/rooms");
      set({ rooms: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load rooms");
    } finally {
      set({ isLoadingRooms: false });
    }
  },

  getAvailableRooms: async () => {
    set({ isLoadingAvailableRooms: true });
    try {
      const res = await axiosInstance.get("/rooms/available");
      set({ availableRooms: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load available rooms");
    } finally {
      set({ isLoadingAvailableRooms: false });
    }
  },

  joinRoom: async (roomId) => {
    try {
      const res = await axiosInstance.post(`/rooms/${roomId}/join`);
      set((state) => ({
        rooms: [...state.rooms, res.data],
        availableRooms: state.availableRooms.filter(room => room._id !== roomId)
      }));
      toast.success("Joined room successfully!");
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to join room");
    }
  },

  leaveRoom: async (roomId) => {
    try {
      await axiosInstance.post(`/rooms/${roomId}/leave`);
      set((state) => ({
        rooms: state.rooms.filter(room => room._id !== roomId),
        selectedRoom: state.selectedRoom?._id === roomId ? null : state.selectedRoom
      }));
      toast.success("Left room successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to leave room");
    }
  },

  setSelectedRoom: (room) => {
    set({ selectedRoom: room });
  },

  getRoomMessages: async (roomId) => {
    set({ isLoadingMessages: true });
    try {
      const res = await axiosInstance.get(`/rooms/${roomId}/messages`);
      set({ roomMessages: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load messages");
    } finally {
      set({ isLoadingMessages: false });
    }
  },

  sendRoomMessage: async (roomId, messageData) => {
    try {
      await axiosInstance.post(`/messages/room/${roomId}`, messageData);
      // Don't add to state here - socket will handle it
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send message");
    }
  },

  addReaction: async (messageId, emoji) => {
    try {
      await axiosInstance.post(`/messages/${messageId}/reaction`, { emoji });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add reaction");
    }
  },

  pinMessage: async (roomId, messageId) => {
    try {
      const res = await axiosInstance.post(`/rooms/${roomId}/pin/${messageId}`);
      toast.success(res.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to pin message");
    }
  },

  muteUser: async (roomId, userId) => {
    try {
      const res = await axiosInstance.post(`/rooms/${roomId}/mute/${userId}`);
      toast.success(res.data.message);
      
      // Update the room data in state to reflect the mute status
      set((state) => {
        if (state.selectedRoom && state.selectedRoom._id === roomId) {
          const updatedRoom = { ...state.selectedRoom };
          if (res.data.isMuted) {
            // User was muted
            if (!updatedRoom.mutedUsers) updatedRoom.mutedUsers = [];
            if (!updatedRoom.mutedUsers.includes(userId)) {
              updatedRoom.mutedUsers.push(userId);
            }
          } else {
            // User was unmuted
            if (updatedRoom.mutedUsers) {
              updatedRoom.mutedUsers = updatedRoom.mutedUsers.filter(id => id !== userId);
            }
          }
          return { selectedRoom: updatedRoom };
        }
        return state;
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to mute user");
    }
  },

  deleteMessage: async (messageId) => {
    try {
      await axiosInstance.delete(`/messages/${messageId}`);
      // Don't update local state here - socket will handle it for real-time updates
      toast.success("Message deleted successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete message");
    }
  },

  addRoomMessage: (message) => {
    set((state) => ({
      roomMessages: [...state.roomMessages, message]
    }));
  },

  updateMessageReactions: (messageId, reactions) => {
    set((state) => ({
      roomMessages: state.roomMessages.map(msg =>
        msg._id === messageId ? { ...msg, reactions } : msg
      )
    }));
  },

  updateDeletedMessage: (messageId, deletedText) => {
    set((state) => ({
      roomMessages: state.roomMessages.map(msg =>
        msg._id === messageId ? { 
          ...msg, 
          text: deletedText, 
          isDeleted: true,
          image: null,
          file: null 
        } : msg
      )
    }));
  },
}));