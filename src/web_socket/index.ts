import { Server as WSServer } from 'ws';
import { verifyToken } from '../utils/encryption';
import WSRoom from './WSRoom';
import ClientSocket from './ClientSocket';
import { messagesRepository, roomRepository, userRepository, videoPlayerRepository } from '../repositories';

export default function createWebSocketServer(): WSServer {
    const port = Number.parseInt(process.env.WS_PORT || "4000", 10);
    const ws = new WSServer({ host: "127.0.0.1", port, path: "/ws" }, () => {
        console.log(`websocket server alive on 127.0.0.1:${port}/ws`);
    });
    let ONLINE_ROOMS: Map<string, WSRoom> = new Map();

    ws.on("connection", async (client: ClientSocket, request) => {
        const url: URL = new URL(request.url, "http://localhost");
        const room_id: string = url.searchParams.get("room_id");
        const cookies = Object.fromEntries((request.headers.cookie || "").split(";").filter(Boolean).map(cookie => {
            const separator = cookie.indexOf("=");
            return separator < 0 ? [cookie.trim(), ""] : [cookie.slice(0, separator).trim(), cookie.slice(separator + 1).trim()];
        }));
        const accessToken: string = cookies["access_token"] || url.searchParams.get("access_token");

        if (!accessToken) {
            client.close(1000, "No access_token.");
            return;
        }

        const token_payload: JWTToken<AuthToken> = verifyToken(accessToken);
        if (!token_payload) {
            client.close(1000, "Bad access_token.");
            return;
        }

        const user: User = await userRepository.getUserById(token_payload.data.user_id);
        client.userSession = { access_token: accessToken, user, user_id: user._id, username: user.username };

        const room: Room = await roomRepository.getRoomById(room_id);
        if (!room) {
            client.close(1000, 'Room does not exist.');
            return;
        }

        // FIXME: Check if user is a member of that room
        let online_room: WSRoom = ONLINE_ROOMS.get(room._id);
        if (online_room == undefined) {
            ONLINE_ROOMS.set(room._id, new WSRoom(room));
        }

        online_room = ONLINE_ROOMS.get(room._id);

        client.broadcast = (eventName, payload) => {
            client.send(JSON.stringify({ eventName, payload }));
        }

        client.on('message', (data) => {
            try {
                const { eventName, payload } = JSON.parse(data.toString());
                if (!["chat", "video_player"].includes(eventName)) {
                    return;
                }

                client.emit(eventName, payload);
            } catch (error) {
                console.error("bad web socket message", error);
            }
        });

        client.on("chat", async (payload: ChatEventPayload) => {
            try {
                const { message, type } = payload;
                const allowedMessageTypes: MessageType[] = ["text", "image"];
                if (message.length == 0 || !allowedMessageTypes.includes(type)) {
                    return;
                }

                const message_ = await messagesRepository.createMessage({
                    room: {
                        _type: "reference",
                        _ref: room_id
                    },
                    user: {
                        _type: "reference",
                        _ref: client.userSession.user_id
                    },
                    message,
                    type
                });

                const msg = await messagesRepository.getMessageById(message_._id);
                online_room.broadcast(client, "chat", msg);
            } catch (error) {
                console.error("bad chat payload", error);
            }
        });

        client.on("video_player", async (payload: VideoPlayerEventPayload) => {
            try {
                const { action } = payload;
                if (action != "sync") {
                    // if (client.member_has_access)
                    if (online_room.admin()._id == client.userSession.user_id) {
                        online_room.broadcast(client, "video_player", payload);
                    }
                } else {
                    online_room.send_to_admin("video_player", payload);
                }

                if (action != "sync" && online_room.admin()._id == client.userSession.user_id) {
                    await videoPlayerRepository.updateVideoPlayerById((room.video_player as VideoPlayer)._id, {
                        is_playing: action == "play",
                        timestamp: payload.data.timestamp,
                        video_id: payload.data.video_url,
                    });
                }
            } catch (error) {
                console.error("bad video_player payload", error);
            }
        });

        client.on('close', (code, reason) => {
            console.log("client closed the connection: ", { code, reason });
            online_room.close_connection(client);
        });

        online_room.new_connection(client);
    });

    return ws;
}

/*
    WebSocket Handler Protocol:
        data: { eventName, payload }
        
        eventName: "chat" || "video_player"

        payload: "chat" { message, type }
        payload: "video_player" { action, video_player_data }

        action: "play" || "pause" || "update" || "start" || "sync"

        video_player_data: "start" || "pause" || "play" || "update" { video_id, timestamp }
*/

