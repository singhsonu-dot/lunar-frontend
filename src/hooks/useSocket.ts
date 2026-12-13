import { useEffect, useRef } from "react";
import { io, Socket } from 'socket.io-client';
import API_URL from "../config/api";

export const useSocket = (token: string | null) => {
    const socketRef = useRef<Socket | null>(null);

    useEffect(() => {
        if (!token) return;

        const socket = io(API_URL, {
            auth: { token },
            transports: ['websocket']
        });

        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('Connected to Lunar Engine:', socket.id);
        });

        socket.on('connect_error', (err) => {
            console.error('Socket Auth Error:', err.message);
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [token]);

    return socketRef.current;
}; 