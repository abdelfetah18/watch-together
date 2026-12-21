import { requireApiUserSession } from "@/utils/request_auth";
import { NextApiRequest, NextApiResponse } from "next";

export default function invite(req: NextApiRequest, res: NextApiResponse) {
    if (!requireApiUserSession(req, res)) return;
    res.status(404).end();
}
