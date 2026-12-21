import { NextApiRequest, NextApiResponse } from "next";
import JWT from "jsonwebtoken";
import { generateToken } from "@/utils/encryption";
import { getUserSession } from "@/utils/request_auth";

export default function updateToken(req: NextApiRequest, res: NextApiResponse) {
    const accessToken = req.headers.authorization || req.cookies.access_token;
    if (!accessToken) {
        res.status(200).json({ status: "error", message: "Access token not provided." });
        return;
    }

    try {
        const token = JWT.verify(accessToken, process.env.JWT_KEY, {
            algorithms: ["HS256"],
            ignoreExpiration: true,
        }) as JWTToken<AuthToken> & { exp?: number };

        if (getUserSession(req)) {
            res.status(200).json({ status: "success", data: { token: accessToken } });
            return;
        }

        if (token.exp && token.exp * 1000 <= Date.now()) {
            res.status(200).json({ status: "success", data: { token: generateToken(token) } });
            return;
        }
    } catch (error) {
        res.status(200).json({ status: "error", message: "Something went wrong", err: error });
        return;
    }

    res.status(200).json({ status: "error", message: "Something went wrong" });
}
