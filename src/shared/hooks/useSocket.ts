import { useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';

// Origen del backend sin `/api/v2`; vacío en dev, donde el proxy de Vite reenvía /socket.io.
const SOCKET_URL = (import.meta.env.VITE_API_URL as string | undefined ?? '').replace(/\/api(?:\/v\d+)?\/?$/, '');

let socket: Socket | null = null;

// Conexión única de la app; conecta recién cuando un componente se une a una sala.
const getSocket = (): Socket => {
    socket ??= io(SOCKET_URL || undefined, { transports: ['websocket', 'polling'], autoConnect: false });
    return socket;
};

interface SpaceRoom {
    spacePublicId: string | null;
    startDate: string;
    endDate: string;
}

/**
 * Une el componente a las salas del espacio entre dos fechas y escucha sus eventos.
 * `onReconnect` corre al recuperar una conexión perdida. Admite un solo componente montado a la vez.
 */
export const useSocket = <T>(
    { spacePublicId, startDate, endDate }: SpaceRoom,
    handlers: Record<string, (data: T) => void>,
    onReconnect: () => void,
) => {
    const handlersRef = useRef(handlers);
    const onReconnectRef = useRef(onReconnect);

    useEffect(() => {
        handlersRef.current = handlers;
        onReconnectRef.current = onReconnect;
    });

    useEffect(() => {
        if (!spacePublicId) return;

        const client = getSocket();
        const room = { spacePublicId, startDate, endDate };
        let joined = client.connected;

        const handleConnect = () => {
            client.emit('join_space', room);
            if (joined) onReconnectRef.current();
            joined = true;
        };
        const handleError = (error: Error) => console.warn('[Socket] Sin conexión:', error.message);
        const listeners = Object.keys(handlersRef.current)
            .map((event) => [event, (data: T) => handlersRef.current[event]?.(data)] as const);

        listeners.forEach(([event, listener]) => client.on(event, listener));
        client.on('connect', handleConnect);
        client.on('connect_error', handleError);

        if (client.connected) client.emit('join_space', room);
        else client.connect();

        return () => {
            listeners.forEach(([event, listener]) => client.off(event, listener));
            client.off('connect', handleConnect);
            client.off('connect_error', handleError);
            if (client.connected) client.emit('leave_space', room);
        };
    }, [spacePublicId, startDate, endDate]);

    // Cierra la conexión al desmontar; cambiar de sala la mantiene abierta.
    useEffect(() => () => { socket?.disconnect(); }, []);
};
