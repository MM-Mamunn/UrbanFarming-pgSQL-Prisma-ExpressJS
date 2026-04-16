import { Router } from "express";
import { createProduce, getAllProduce, getProduceById, updateProduce, deleteProduce } from "../controllers/produce.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";

const router = Router();

/**
 * @swagger
 * /api/produces:
 *   get:
 *     tags: [Produce]
 *     summary: Get all produce (paginated)
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *       - { in: query, name: category, schema: { type: string } }
 *       - { in: query, name: search, schema: { type: string } }
 *     responses:
 *       200: { description: Produce list }
 */
router.get("/", getAllProduce);

/**
 * @swagger
 * /api/produces/{id}:
 *   get:
 *     tags: [Produce]
 *     summary: Get produce by ID
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Produce details }
 */
router.get("/:id", getProduceById);

/**
 * @swagger
 * /api/produces:
 *   post:
 *     tags: [Produce]
 *     summary: Create produce (Vendor only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, description, price, category, availableQuantity]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               category: { type: string }
 *               availableQuantity: { type: integer }
 *     responses:
 *       201: { description: Produce created }
 */
router.post("/", authenticate, authorize("VENDOR"), validateBody(["name", "description", "price", "category", "availableQuantity"]), createProduce);

/**
 * @swagger
 * /api/produces/{id}:
 *   put:
 *     tags: [Produce]
 *     summary: Update produce (owner Vendor only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Produce updated }
 */
router.put("/:id", authenticate, authorize("VENDOR"), updateProduce);

/**
 * @swagger
 * /api/produces/{id}:
 *   delete:
 *     tags: [Produce]
 *     summary: Delete produce
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Produce deleted }
 */
router.delete("/:id", authenticate, authorize("VENDOR", "ADMIN"), deleteProduce);

export default router;
