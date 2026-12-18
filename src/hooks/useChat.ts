import { ChatEvent } from "@/domain/WebSocketClient";
import WebSocketContext from "@/contexts/WebSocketContext";
import { getMessages } from "@/services/RoomService";
import { useContext, useEffect, useState } from "react";

export default function useChat(roomId: string) {
    const ws = useContext(WebSocketContext);
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        getMessagesHandler();

        if (!ws) {
            return;
        }

        ws.addEventListener("chat", chatCallback);

        return () => {
            ws.removeEventListener("chat", chatCallback);
        };
    }, [roomId, ws]);

    function chatCallback(chatEvent: ChatEvent): void {
        setMessages(state => [...state, chatEvent.detail]);
    }

    async function getMessagesHandler(): Promise<void> {
        setIsLoading(true);
        const result = await getMessages(roomId);
        console.log({ result });
        if (result.isSuccess()) {
            setMessages(result.value);
        }
        setIsLoading(false);
    }

    function sendMessage(message: Message): void {
        ws?.send<{ message: string; type: string; }>("chat", { message: message.message, type: message.type });
        setMessages(state => [...state, message]);
    }

    return {
        messages,
        isLoading,
        sendMessage,
    };
}
