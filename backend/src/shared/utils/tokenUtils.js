import jwt from "jsonwebtoken";
import createLogger from "../logger.js";

const logger = createLogger("tokenUtils");
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  logger.error("JWT_SECRET not set in environment variables");
  throw new Error("JWT_SECRET is required");
}

const generateToken = (payload, expiresIn = "1h") => {
  try {
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn });
    logger.info("Token generated successfully", { userId: payload.userId });
    return token;
  } catch (error) {
    logger.error("Error generating token", { error: error.message });
    throw new Error("Token generation failed");
  }
};

const generateRefreshToken = (payload) => {
  try {
    const token = generateToken(payload, "7d");
    logger.info("Refresh token generated", { userId: payload.userId });
    return token;
  } catch (error) {
    logger.error("Error generating refresh token", { error: error.message });
    throw new Error("Refresh token generation failed");
  }
};

const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (error) {
    logger.warn("Token verification failed", { error: error.message });
    throw new Error("Token verification failed");
  }
};

const extractTokenFromHeader = (authHeader) => {
  if (!authHeader) return null;
  const parts = authHeader.split(" ");
  return parts.length === 2 && parts[0] === "Bearer" ? parts[1] : null;
};

export {
  generateToken,
  generateRefreshToken,
  verifyToken,
  extractTokenFromHeader,
};
