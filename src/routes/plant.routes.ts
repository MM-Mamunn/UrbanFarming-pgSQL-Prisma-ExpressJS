import { Router } from "express";
import { createPlant, getPlant, getMyPlants, updatePlant, deletePlant } from "../controllers/plant.controller";
import { authenticate } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";

const router = Router();

/**
 * @swagger
 * /api/plants:
 *   post:
 *     tags: [Plants]
 *     summary: Create a plant tracking record
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, species]
 *             properties:
 *               name: { type: string }
 *               species: { type: string }
 *               notes: { type: string }
 *     responses:
 *       201: { description: Plant created }
 */
router.post("/", authenticate, validateBody(["name", "species"]), createPlant);

/**
 * @swagger
 * /api/plants:
 *   get:
 *     tags: [Plants]
 *     summary: Get my plants
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Plants list }
 */
router.get("/", authenticate, getMyPlants);

/**
 * @swagger
 * /api/plants/{id}:
 *   get:
 *     tags: [Plants]
 *     summary: Get plant by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Plant details }
 */
router.get("/:id", authenticate, getPlant);

/**
 * @swagger
 * /api/plants/{id}:
 *   patch:
 *     tags: [Plants]
 *     summary: Update plant (health, growth stage, notes)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               healthStatus: { type: string, enum: [HEALTHY, NEEDS_ATTENTION, CRITICAL] }
 *               growthStage: { type: string, enum: [SEEDLING, VEGETATIVE, FLOWERING, FRUITING, HARVEST] }
 *               notes: { type: string }
 *     responses:
 *       200: { description: Plant updated (real-time event emitted) }
 */
router.patch("/:id", authenticate, updatePlant);

/**
 * @swagger
 * /api/plants/{id}:
 *   delete:
 *     tags: [Plants]
 *     summary: Delete plant
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Plant deleted }
 */
router.delete("/:id", authenticate, deletePlant);

export default router;
