import { verifyToken, extractTokenFromHeader } from "../utils/tokenUtils.js";
import createLogger from "../logger.js";

const logger = createLogger("authMiddleware");

export const verifyAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = extractTokenFromHeader(authHeader);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "No token provided",
      });
    }

    const decoded = verifyToken(token);
    req.user = decoded;
    logger.info("User authenticated", { userId: decoded.userId });
    next();
  } catch (error) {
    logger.warn("Authentication failed", { error: error.message });
    res.status(401).json({
      success: false,
      error: "Invalid or expired token",
    });
  }
};
