import { Response } from "express";
import prisma from "../config/prisma";
import { sendSuccess, sendError, sendPaginated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

export async function createOrder(req: AuthRequest, res: Response) {
  try {
    const { produceId, quantity } = req.body;

    const produce = await prisma.produce.findUnique({ where: { id: produceId }, include: { vendor: true } });
    if (!produce) return sendError(res, "Produce not found", 404);
    if (produce.availableQuantity < (quantity || 1)) {
      return sendError(res, "Insufficient quantity available", 400);
    }

    const qty = quantity || 1;
    const total = produce.price * qty;

    const order = await prisma.order.create({
      data: { userId: req.user!.id, produceId, vendorId: produce.vendorId, quantity: qty, total },
    });

    await prisma.produce.update({
      where: { id: produceId },
      data: { availableQuantity: { decrement: qty } },
    });

    return sendSuccess(res, order, "Order placed successfully", 201);
  } catch (error) {
    return sendError(res, "Failed to create order", 500);
  }
}

export async function getMyOrders(req: AuthRequest, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { userId: req.user!.id },
        skip,
        take: limit,
        include: { produce: { select: { name: true, price: true } } },
        orderBy: { orderDate: "desc" },
      }),
      prisma.order.count({ where: { userId: req.user!.id } }),
    ]);

    return sendPaginated(res, orders, total, page, limit, "Orders retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve orders", 500);
  }
}

export async function updateOrderStatus(req: AuthRequest, res: Response) {
  try {
    const { status } = req.body;
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
    });
    return sendSuccess(res, order, "Order status updated");
  } catch (error) {
    return sendError(res, "Failed to update order status", 500);
  }
}
