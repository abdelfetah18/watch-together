import { NextApiRequest, NextApiResponse } from "next";

export default function signOut(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        res.status(405).json({ status: "error", message: "Method not allowed." });
        return;
    }

    res.setHeader(
        "Set-Cookie",
        "access_token=; Path=/; HttpOnly; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT"
    );
    res.status(200).json({ status: "success", message: "Signed out." });
}
