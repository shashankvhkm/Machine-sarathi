const jwt = require('jsonwebtoken');
const pool = require('./db');

exports.setupSocketIO = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('No token'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.user.email}`);

    socket.on('join_room', (roomId) => {
      socket.join(`room_${roomId}`);
    });

    socket.on('leave_room', (roomId) => {
      socket.leave(`room_${roomId}`);
    });

    socket.on('typing', ({ roomId, isTyping }) => {
      socket.to(`room_${roomId}`).emit('typing', { userId: socket.user.id, isTyping });
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.user.email}`);
    });
  });
};
