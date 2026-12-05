import { io } from 'socket.io-client';

let socketInstance = null;

export const getSocket = () => {
  const token = localStorage.getItem('skillconnect_token');
  if (!token) return null;

  if (!socketInstance) {
    const url = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    socketInstance = io(url, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
    });
  }
  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};
