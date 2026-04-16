import { Response } from "express";
import prisma from "../config/prisma";
import { sendSuccess, sendError, sendPaginated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

export async function createRentalSpace(req: AuthRequest, res: Response) {
  try {
    const profile = await prisma.vendorProfile.findUnique({ where: { userId: req.user!.id } });
    if (!profile) return sendError(res, "Vendor profile not found", 404);

    const { location, size, pricePerMonth } = req.body;
    const space = await prisma.rentalSpace.create({
      data: { vendorId: profile.id, location, size, pricePerMonth: parseFloat(pricePerMonth) },
    });

    return sendSuccess(res, space, "Rental space created", 201);
  } catch (error) {
    return sendError(res, "Failed to create rental space", 500);
  }
}

export async function getRentalSpaces(req: AuthRequest, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const location = req.query.location as string;

    const where: any = { isAvailable: true };
    if (location) where.location = { contains: location, mode: "insensitive" };

    const [spaces, total] = await Promise.all([
      prisma.rentalSpace.findMany({ skip, take: limit, where, include: { vendor: { select: { farmName: true } } }, orderBy: { createdAt: "desc" } }),
      prisma.rentalSpace.count({ where }),
    ]);

    return sendPaginated(res, spaces, total, page, limit, "Rental spaces retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve rental spaces", 500);
  }
}

export async function bookRentalSpace(req: AuthRequest, res: Response) {
  try {
    const space = await prisma.rentalSpace.findUnique({ where: { id: req.params.id } });
    if (!space) return sendError(res, "Rental space not found", 404);
    if (!space.isAvailable) return sendError(res, "Rental space is not available", 400);

    const updated = await prisma.rentalSpace.update({
      where: { id: req.params.id },
      data: { isAvailable: false, bookedBy: req.user!.id },
    });

    return sendSuccess(res, updated, "Rental space booked successfully");
  } catch (error) {
    return sendError(res, "Failed to book rental space", 500);
  }
}
