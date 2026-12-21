import { WebSocketClient } from "@/domain/WebSocketClient";
import { createContext, useEffect, useState } from "react";

const WebSocketContext = createContext<WebSocketClient>(null);

export function RoomWebSocketProvider({ roomId, children }: { roomId: string; children: React.ReactNode }) {
    const [client, setClient] = useState<WebSocketClient>(null);

    useEffect(() => {
        if (!roomId) {
            return;
        }

        const hostname = location.host;
        const websocketUrl = process.env.NODE_ENV === "production"
            ? `${location.protocol.includes("https") ? "wss" : "ws"}://${hostname}/ws`
            : "ws://localhost:4000/ws";
        const socketClient = new WebSocketClient(new WebSocket(`${websocketUrl}?room_id=${roomId}`));
        setClient(socketClient);

        return () => {
            socketClient.close();
        };
    }, [roomId]);

    if (!client) {
        return null;
    }

    return <WebSocketContext.Provider value={client}>{children}</WebSocketContext.Provider>;
}

export default WebSocketContext;
