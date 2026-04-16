import { Response } from "express";
import prisma from "../config/prisma";
import { sendSuccess, sendError, sendPaginated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

export async function createProduce(req: AuthRequest, res: Response) {
  try {
    const profile = await prisma.vendorProfile.findUnique({ where: { userId: req.user!.id } });
    if (!profile) return sendError(res, "Vendor profile not found", 404);
    if (profile.certificationStatus !== "APPROVED") {
      return sendError(res, "Vendor must be approved to list products", 403);
    }

    const { name, description, price, category, availableQuantity } = req.body;
    const produce = await prisma.produce.create({
      data: { vendorId: profile.id, name, description, price: parseFloat(price), category, availableQuantity: parseInt(availableQuantity) },
    });

    return sendSuccess(res, produce, "Produce created successfully", 201);
  } catch (error) {
    return sendError(res, "Failed to create produce", 500);
  }
}

export async function getAllProduce(req: AuthRequest, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;
    const category = req.query.category as string;
    const search = req.query.search as string;

    const where: any = {};
    if (category) where.category = category;
    if (search) where.name = { contains: search, mode: "insensitive" };

    const [produces, total] = await Promise.all([
      prisma.produce.findMany({ skip, take: limit, where, include: { vendor: { select: { farmName: true, farmLocation: true } } }, orderBy: { createdAt: "desc" } }),
      prisma.produce.count({ where }),
    ]);

    return sendPaginated(res, produces, total, page, limit, "Produces retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve produces", 500);
  }
}

export async function getProduceById(req: AuthRequest, res: Response) {
  try {
    const produce = await prisma.produce.findUnique({
      where: { id: req.params.id },
      include: { vendor: { select: { farmName: true, farmLocation: true } } },
    });
    if (!produce) return sendError(res, "Produce not found", 404);
    return sendSuccess(res, produce, "Produce retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve produce", 500);
  }
}

export async function updateProduce(req: AuthRequest, res: Response) {
  try {
    const produce = await prisma.produce.findUnique({ where: { id: req.params.id }, include: { vendor: true } });
    if (!produce) return sendError(res, "Produce not found", 404);
    if (produce.vendor.userId !== req.user!.id) return sendError(res, "Not authorized", 403);

    const updated = await prisma.produce.update({ where: { id: req.params.id }, data: req.body });
    return sendSuccess(res, updated, "Produce updated");
  } catch (error) {
    return sendError(res, "Failed to update produce", 500);
  }
}

export async function deleteProduce(req: AuthRequest, res: Response) {
  try {
    const produce = await prisma.produce.findUnique({ where: { id: req.params.id }, include: { vendor: true } });
    if (!produce) return sendError(res, "Produce not found", 404);
    if (produce.vendor.userId !== req.user!.id && req.user!.role !== "ADMIN") {
      return sendError(res, "Not authorized", 403);
    }

    await prisma.produce.delete({ where: { id: req.params.id } });
    return sendSuccess(res, null, "Produce deleted");
  } catch (error) {
    return sendError(res, "Failed to delete produce", 500);
  }
}
