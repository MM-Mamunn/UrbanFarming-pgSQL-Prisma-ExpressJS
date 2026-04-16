import { Router } from "express";
import { createOrder, getMyOrders, updateOrderStatus } from "../controllers/order.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";

const router = Router();

/**
 * @swagger
 * /api/orders:
 *   post:
 *     tags: [Orders]
 *     summary: Create an order (Customer only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [produceId]
 *             properties:
 *               produceId: { type: string }
 *               quantity: { type: integer, default: 1 }
 *     responses:
 *       201: { description: Order created }
 */
router.post("/", authenticate, authorize("CUSTOMER"), validateBody(["produceId"]), createOrder);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     tags: [Orders]
 *     summary: Get my orders
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *     responses:
 *       200: { description: Orders list }
 */
router.get("/", authenticate, getMyOrders);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   patch:
 *     tags: [Orders]
 *     summary: Update order status (Vendor/Admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED] }
 *     responses:
 *       200: { description: Order status updated }
 */
router.patch("/:id/status", authenticate, authorize("VENDOR", "ADMIN"), updateOrderStatus);

export default router;
