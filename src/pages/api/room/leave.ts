import { requireApiUserSession } from "@/utils/request_auth";
export default async function handler(req, res) {
    if (!requireApiUserSession(req, res)) return;
    res.status(405).json({
        status: "error",
        message: "method not found!"
    });
}
