import { getUserSession } from "@/utils/request_auth";
import { roomRepository } from "@/repositories";

export default async function handler(req, res) {
    const userSession = getUserSession(req);
    if (!userSession) {
        res.redirect(302, "/user/sign_in");
        return;
    }
    const rooms = await roomRepository.getPublicRoomsUserIsNotMemberOf(userSession.user_id);
    res.status(200).json({ status: "success", data: rooms });
}
