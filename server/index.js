import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { matchmaker } from './matchmaking.js';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ["*"],
    methods: ["GET", "POST"]
  }
});

// Store socket references
const socketMap = new Map();

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  socketMap.set(socket.id, socket);

  // Join queue for matchmaking
  socket.on('join-queue', ({ type }) => {
    console.log(`${socket.id} joining ${type} queue`);
    
    const match = matchmaker.addToQueue(socket, type);
    
    if (match) {
      const { partner, roomId } = match;
      
      // Notify both users
      socket.join(roomId);
      socketMap.get(partner.id)?.join(roomId);
      
      socket.emit('match-found', { 
        roomId, 
        partnerId: partner.id,
        type 
      });
      
      socketMap.get(partner.id)?.emit('match-found', { 
        roomId, 
        partnerId: socket.id,
        type 
      });
      
      console.log(`Matched ${socket.id} with ${partner.id} in room ${roomId}`);
    } else {
      socket.emit('queue-status', { 
        position: matchmaker.getQueueLength(type),
        type 
      });
    }
  });

  // Leave queue
  socket.on('leave-queue', () => {
    matchmaker.removeFromQueue(socket.id);
    console.log(`${socket.id} left queue`);
  });

  // Chat message
  socket.on('chat-message', ({ roomId, message }) => {
    socket.to(roomId).emit('chat-message', {
      message,
      sender: socket.id
    });
  });

  // Typing indicator
  socket.on('typing', ({ roomId, isTyping }) => {
    socket.to(roomId).emit('typing', { isTyping });
  });

  // WebRTC signaling
  socket.on('webrtc-signal', ({ roomId, targetId, signal }) => {
    const targetSocket = socketMap.get(targetId);
    if (targetSocket) {
      targetSocket.emit('webrtc-signal', {
        signal,
        sender: socket.id
      });
    }
  });

  // End chat
  socket.on('end-chat', ({ roomId }) => {
    const participants = matchmaker.endRoom(roomId);
    
    participants.forEach(participantId => {
      const participantSocket = socketMap.get(participantId);
      if (participantSocket) {
        participantSocket.emit('chat-ended');
        participantSocket.leave(roomId);
      }
    });
    
    console.log(`Room ${roomId} ended`);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    matchmaker.removeFromQueue(socket.id);
    socketMap.delete(socket.id);
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 StrangerChat server running on port ${PORT}`);
});