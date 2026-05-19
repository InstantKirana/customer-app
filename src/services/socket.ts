// ============================================================
// Socket.io Client — Real-time: order status, driver location
// ============================================================
import { io, Socket } from 'socket.io-client';
import { Config } from '../constants/config';
import { Storage, StorageKeys } from './storage';

let socket: Socket | null = null;

export const SocketService = {
  connect: (): Socket => {
    if (socket?.connected) return socket;

    const token = Storage.getString(StorageKeys.AUTH_TOKEN);

    socket = io(Config.SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error.message);
    });

    return socket;
  },

  disconnect: (): void => {
    socket?.disconnect();
    socket = null;
  },

  // Subscribe to live driver location updates
  onDriverLocation: (
    orderId: string,
    cb: (data: { lat: number; lng: number; heading: number }) => void,
  ) => {
    socket?.on(`driver:location:${orderId}`, cb);
  },

  // Subscribe to order status changes
  onOrderStatus: (
    orderId: string,
    cb: (data: { status: string; message: string }) => void,
  ) => {
    socket?.on(`order:status:${orderId}`, cb);
  },

  // Subscribe to store accepting/rejecting order
  onStoreResponse: (
    orderId: string,
    cb: (data: { accepted: boolean; reason?: string }) => void,
  ) => {
    socket?.on(`store:response:${orderId}`, cb);
  },

  // Join a room (e.g., order room for live updates)
  joinRoom: (room: string) => {
    socket?.emit('join:room', { room });
  },

  leaveRoom: (room: string) => {
    socket?.emit('leave:room', { room });
  },

  off: (event: string) => {
    socket?.off(event);
  },

  getSocket: (): Socket | null => socket,
};
