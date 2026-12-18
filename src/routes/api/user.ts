import { verifyToken } from '../../utils/encryption';
import { Request, Response, NextFunction } from 'express';

export default async (req: Request, res: Response, nextR: NextFunction) => {
  let access_token = req.headers.authorization || req.cookies.access_token;
  if (!access_token) {
    res.status(401).json({ status: "error", message: "Access token not provided." });
    return;
  }

  try {
    let is_valid: JWTToken<AuthToken> = verifyToken(access_token);
    req.userSession = { access_token, ...is_valid.data };
    nextR();
  } catch (err) {
    res.status(401).json({ status: "error", message: "Invalid access token." });
  }
}
