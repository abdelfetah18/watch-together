import { requireApiUserSession } from "@/utils/request_auth";
import { messagesRepository } from "@/repositories";

export default async function handler(req, res) {
    const userSession = requireApiUserSession(req, res);
    if (!userSession) return;
    const { room_id } = req.query;

    const messages = await messagesRepository.listMessagesForRoomMember(room_id, userSession.user_id);

    res.status(200).json({ status: "success", data: messages });
}
