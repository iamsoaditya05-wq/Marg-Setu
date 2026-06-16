import { Server as HTTPServer } from 'http';
import { Server as SocketServer, Socket } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';
import { logger } from '../utils/logger';

let io: SocketServer | null = null;

export const initSocket = (server: HTTPServer): SocketServer => {
  io = new SocketServer(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Auth middleware for socket
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    try {
      const decoded = verifyAccessToken(token);
      (socket as any).user = decoded;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user;
    logger.info(`Socket connected: ${socket.id} (${user?.email})`);

    // Join personal room
    socket.join(`user:${user?.userId}`);

    // Join role-based rooms
    if (user?.role === 'MUNICIPAL_OFFICER' || user?.role === 'ADMIN') {
      socket.join('officers');
    }
    if (user?.role === 'CONTRACTOR') {
      socket.join('contractors');
    }

    // Subscribe to area
    socket.on('subscribeArea', (area: string) => {
      socket.join(`area:${area}`);
      logger.debug(`User ${user?.userId} subscribed to area: ${area}`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  logger.info('✅ Socket.IO initialized');
  return io;
};

export const getIO = (): SocketServer | null => io;
