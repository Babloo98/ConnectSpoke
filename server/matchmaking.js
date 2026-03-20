// Matchmaking queue manager
import { v4 as uuidv4 } from 'uuid';

class Matchmaker {
  constructor() {
    this.textQueue = [];
    this.videoQueue = [];
    this.activeRooms = new Map();
  }

  addToQueue(socket, type) {
    const queue = type === 'video' ? this.videoQueue : this.textQueue;
    
    // Check if this socket is already in queue
    const existingIndex = queue.findIndex(s => s.id === socket.id);
    if (existingIndex !== -1) {
      return null;
    }

    // Check if there's someone in the opposite queue we can match (same type preference)
    if (queue.length > 0) {
      const partner = queue.shift();
      
      // Create a room
      const roomId = uuidv4();
      
      // Store room info
      this.activeRooms.set(roomId, {
        id: roomId,
        participants: [partner.id, socket.id],
        type,
        createdAt: Date.now()
      });

      return { partner, roomId };
    }

    // Add to queue
    queue.push(socket);
    return null;
  }

  removeFromQueue(socketId) {
    const textIndex = this.textQueue.findIndex(s => s.id === socketId);
    if (textIndex !== -1) {
      this.textQueue.splice(textIndex, 1);
      return true;
    }

    const videoIndex = this.videoQueue.findIndex(s => s.id === socketId);
    if (videoIndex !== -1) {
      this.videoQueue.splice(videoIndex, 1);
      return true;
    }

    return false;
  }

  getPartner(roomId, socketId) {
    const room = this.activeRooms.get(roomId);
    if (!room) return null;
    
    const partnerId = room.participants.find(id => id !== socketId);
    return partnerId;
  }

  endRoom(roomId) {
    const room = this.activeRooms.get(roomId);
    if (room) {
      this.activeRooms.delete(roomId);
      return room.participants;
    }
    return [];
  }

  getQueueLength(type) {
    return type === 'video' ? this.videoQueue.length : this.textQueue.length;
  }
}

export const matchmaker = new Matchmaker();