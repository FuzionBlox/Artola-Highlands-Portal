import { type Request, type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? process.env.SESSION_SECRET ?? "changeme-dev-secret";

export interface JwtPayload {
  ownerId: number;
  isAdmin: boolean;
}

declare global {
  namespace Express {
    interface Request {
      owner?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: true, message: "Missing or invalid Authorization header", code: "UNAUTHORIZED" });
    return;
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
    req.owner = payload;
    next();
  } catch {
    res.status(401).json({ error: true, message: "Invalid or expired token", code: "AUTH_FAILED" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.owner?.isAdmin) {
    res.status(403).json({ error: true, message: "Admin access required", code: "FORBIDDEN" });
    return;
  }
  next();
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}
