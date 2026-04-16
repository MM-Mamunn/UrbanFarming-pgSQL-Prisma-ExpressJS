import { Response } from "express";
import prisma from "../config/prisma";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

export async function createProfile(req: AuthRequest, res: Response) {
  try {
    const { farmName, farmLocation } = req.body;

    const existing = await prisma.vendorProfile.findUnique({ where: { userId: req.user!.id } });
    if (existing) return sendError(res, "Vendor profile already exists", 409);

    const profile = await prisma.vendorProfile.create({
      data: { userId: req.user!.id, farmName, farmLocation },
    });

    return sendSuccess(res, profile, "Vendor profile created", 201);
  } catch (error) {
    return sendError(res, "Failed to create vendor profile", 500);
  }
}

export async function getProfile(req: AuthRequest, res: Response) {
  try {
    const profile = await prisma.vendorProfile.findUnique({
      where: { userId: req.user!.id },
      include: { produces: true, rentalSpaces: true, sustainabilityCerts: true },
    });
    if (!profile) return sendError(res, "Vendor profile not found", 404);
    return sendSuccess(res, profile, "Vendor profile retrieved");
  } catch (error) {
    return sendError(res, "Failed to get vendor profile", 500);
  }
}

export async function uploadCertification(req: AuthRequest, res: Response) {
  try {
    const profile = await prisma.vendorProfile.findUnique({ where: { userId: req.user!.id } });
    if (!profile) return sendError(res, "Vendor profile not found", 404);

    const { certifyingAgency, certificationDate, documentUrl } = req.body;

    const cert = await prisma.sustainabilityCert.create({
      data: {
        vendorId: profile.id,
        certifyingAgency,
        certificationDate: new Date(certificationDate),
        documentUrl,
      },
    });

    return sendSuccess(res, cert, "Certification uploaded", 201);
  } catch (error) {
    return sendError(res, "Failed to upload certification", 500);
  }
}
