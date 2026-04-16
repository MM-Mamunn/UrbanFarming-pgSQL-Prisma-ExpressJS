import { Router } from "express";
import { createRentalSpace, getRentalSpaces, bookRentalSpace } from "../controllers/rental.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";

const router = Router();

/**
 * @swagger
 * /api/rental-spaces:
 *   get:
 *     tags: [Rental]
 *     summary: Get available rental spaces
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *       - { in: query, name: location, schema: { type: string } }
 *     responses:
 *       200: { description: Rental spaces list }
 */
router.get("/", getRentalSpaces);

/**
 * @swagger
 * /api/rental-spaces:
 *   post:
 *     tags: [Rental]
 *     summary: Create rental space (Vendor only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [location, size, pricePerMonth]
 *             properties:
 *               location: { type: string }
 *               size: { type: string }
 *               pricePerMonth: { type: number }
 *     responses:
 *       201: { description: Rental space created }
 */
router.post("/", authenticate, authorize("VENDOR"), validateBody(["location", "size", "pricePerMonth"]), createRentalSpace);

/**
 * @swagger
 * /api/rental-spaces/{id}/book:
 *   post:
 *     tags: [Rental]
 *     summary: Book a rental space (Customer only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Space booked }
 */
router.post("/:id/book", authenticate, authorize("CUSTOMER"), bookRentalSpace);

export default router;
