import { NextApiRequest, NextApiResponse } from "next";
import { verifyToken } from "./encryption";

type AuthenticatedRequest = Pick<NextApiRequest, "headers" | "cookies">;

function readAccessToken(req: AuthenticatedRequest): string | null {
    const authorization = req.headers.authorization;
    if (authorization) return authorization;

    const cookieToken = req.cookies?.access_token;
    if (cookieToken) return cookieToken;

    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) return null;

    for (const part of cookieHeader.split(";")) {
        const separator = part.indexOf("=");
        if (separator < 0 || part.slice(0, separator).trim() !== "access_token") continue;
        const value = part.slice(separator + 1).trim();
        try {
            return decodeURIComponent(value);
        } catch {
            return value;
        }
    }
    return null;
}

export function getUserSession(req: AuthenticatedRequest): UserSession | null {
    const access_token = readAccessToken(req);
    if (!access_token) return null;

    const token = verifyToken(access_token) as JWTToken<AuthToken> | null;
    if (!token?.data) return null;

    return { access_token, ...token.data };
}

export function requireApiUserSession(req: AuthenticatedRequest, res: NextApiResponse): UserSession | null {
    const access_token = readAccessToken(req);
    if (!access_token) {
        res.status(401).json({ status: "error", message: "Access token not provided." });
        return null;
    }

    const token = verifyToken(access_token) as JWTToken<AuthToken> | null;
    if (!token?.data) {
        res.status(401).json({ status: "error", message: "Invalid access token." });
        return null;
    }

    return { access_token, ...token.data };
}

export function protectedPageProps(req: AuthenticatedRequest) {
    if (!getUserSession(req)) {
        return { redirect: { destination: "/user/sign_in", statusCode: 302 } };
    }
    return { props: {} };
}
