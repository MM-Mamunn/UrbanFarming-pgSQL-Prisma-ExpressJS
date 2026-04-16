import { Response } from "express";
import prisma from "../config/prisma";
import { sendSuccess, sendError, sendPaginated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

export async function getVendors(req: AuthRequest, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [vendors, total] = await Promise.all([
      prisma.vendorProfile.findMany({
        skip,
        take: limit,
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.vendorProfile.count(),
    ]);

    return sendPaginated(res, vendors, total, page, limit, "Vendors retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve vendors", 500);
  }
}

export async function approveVendor(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status } = req.body; // APPROVED or REJECTED

    const vendor = await prisma.vendorProfile.update({
      where: { id },
      data: { certificationStatus: status },
    });

    return sendSuccess(res, vendor, `Vendor ${status.toLowerCase()} successfully`);
  } catch (error) {
    return sendError(res, "Failed to update vendor status", 500);
  }
}

export async function verifyCertification(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status } = req.body; // VERIFIED or REJECTED

    const cert = await prisma.sustainabilityCert.update({
      where: { id },
      data: { status },
    });

    return sendSuccess(res, cert, `Certification ${status.toLowerCase()} successfully`);
  } catch (error) {
    return sendError(res, "Failed to update certification", 500);
  }
}

export async function getAllUsers(req: AuthRequest, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count(),
    ]);

    return sendPaginated(res, users, total, page, limit, "Users retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve users", 500);
  }
}
