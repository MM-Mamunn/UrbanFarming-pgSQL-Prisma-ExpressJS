import { Response } from "express";
import prisma from "../config/prisma";
import { sendSuccess, sendError } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

// Socket.io instance will be injected
let io: any = null;
export function setSocketIO(socketIO: any) {
  io = socketIO;
}

export async function createPlant(req: AuthRequest, res: Response) {
  try {
    const { name, species, notes } = req.body;
    const plant = await prisma.plant.create({
      data: { userId: req.user!.id, name, species, notes },
    });
    return sendSuccess(res, plant, "Plant created successfully", 201);
  } catch (error) {
    return sendError(res, "Failed to create plant", 500);
  }
}

export async function getPlant(req: AuthRequest, res: Response) {
  try {
    const plant = await prisma.plant.findUnique({ where: { id: req.params.id } });
    if (!plant) return sendError(res, "Plant not found", 404);
    return sendSuccess(res, plant, "Plant retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve plant", 500);
  }
}

export async function getMyPlants(req: AuthRequest, res: Response) {
  try {
    const plants = await prisma.plant.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: "desc" },
    });
    return sendSuccess(res, plants, "Plants retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve plants", 500);
  }
}

export async function updatePlant(req: AuthRequest, res: Response) {
  try {
    const plant = await prisma.plant.findUnique({ where: { id: req.params.id } });
    if (!plant) return sendError(res, "Plant not found", 404);
    if (plant.userId !== req.user!.id) return sendError(res, "Not authorized", 403);

    const updated = await prisma.plant.update({ where: { id: req.params.id }, data: req.body });

    // Emit real-time update via Socket.io
    if (io) {
      io.emit("plant-update", { plantId: updated.id, ...updated });
    }

    return sendSuccess(res, updated, "Plant updated");
  } catch (error) {
    return sendError(res, "Failed to update plant", 500);
  }
}

export async function deletePlant(req: AuthRequest, res: Response) {
  try {
    const plant = await prisma.plant.findUnique({ where: { id: req.params.id } });
    if (!plant) return sendError(res, "Plant not found", 404);
    if (plant.userId !== req.user!.id) return sendError(res, "Not authorized", 403);

    await prisma.plant.delete({ where: { id: req.params.id } });
    return sendSuccess(res, null, "Plant deleted");
  } catch (error) {
    return sendError(res, "Failed to delete plant", 500);
  }
}
