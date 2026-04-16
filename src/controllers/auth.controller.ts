import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt, { Secret } from "jsonwebtoken";
import prisma from "../config/prisma";
import { config } from "../config";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, role } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return sendError(res, "Email already registered", 409);

    const validRoles = ["ADMIN", "VENDOR", "CUSTOMER"];
    const userRole = validRoles.includes(role?.toUpperCase()) ? role.toUpperCase() : "CUSTOMER";

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role: userRole },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn,
    });

    return sendSuccess(res, { user, token }, "User registered successfully", 201);
  } catch (error) {
    return sendError(res, "Registration failed", 500);
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return sendError(res, "Invalid credentials", 401);

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return sendError(res, "Invalid credentials", 401);

    const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, config.jwtSecret as Secret, {
      expiresIn: config.jwtExpiresIn,
    });

    return sendSuccess(res, {
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    }, "Login successful");
  } catch (error) {
    return sendError(res, "Login failed", 500);
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    if (!user) return sendError(res, "User not found", 404);
    return sendSuccess(res, user, "User profile retrieved");
  } catch (error) {
    return sendError(res, "Failed to get profile", 500);
  }
}
