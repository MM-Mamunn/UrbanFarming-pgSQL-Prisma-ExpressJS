import dotenv from "dotenv";
import { SignOptions } from "jsonwebtoken";
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  jwtSecret: process.env.JWT_SECRET || "fallback-secret-change-me",
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"], // ✅ fix
  nodeEnv: process.env.NODE_ENV || "development",
};