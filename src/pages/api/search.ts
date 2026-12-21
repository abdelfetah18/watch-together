import { getUserSession } from "@/utils/request_auth";
import { roomRepository } from "@/repositories";

export default async function handler(req, res) {
    if (!getUserSession(req)) {
        res.redirect(302, "/user/sign_in");
        return;
    }
    let { query } = req.query;
    let rooms = await roomRepository.searchPublicRoomsByNameMatch(query);
    res.status(200).json({ status: "success", data: rooms });
}
