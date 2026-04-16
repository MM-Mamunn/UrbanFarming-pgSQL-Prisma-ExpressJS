import { Router } from "express";
import { createProfile, getProfile, uploadCertification } from "../controllers/vendor.controller";
import { authenticate, authorize } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";

const router = Router();

/**
 * @swagger
 * /api/vendor/profile:
 *   post:
 *     tags: [Vendor]
 *     summary: Create vendor profile
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [farmName, farmLocation]
 *             properties:
 *               farmName: { type: string }
 *               farmLocation: { type: string }
 *     responses:
 *       201: { description: Profile created }
 */
router.post("/profile", authenticate, authorize("VENDOR"), validateBody(["farmName", "farmLocation"]), createProfile);

/**
 * @swagger
 * /api/vendor/profile:
 *   get:
 *     tags: [Vendor]
 *     summary: Get own vendor profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Vendor profile }
 */
router.get("/profile", authenticate, authorize("VENDOR"), getProfile);

/**
 * @swagger
 * /api/vendor/certifications:
 *   post:
 *     tags: [Vendor]
 *     summary: Upload sustainability certification
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [certifyingAgency, certificationDate]
 *             properties:
 *               certifyingAgency: { type: string }
 *               certificationDate: { type: string, format: date }
 *               documentUrl: { type: string }
 *     responses:
 *       201: { description: Certification uploaded }
 */
router.post("/certifications", authenticate, authorize("VENDOR"), validateBody(["certifyingAgency", "certificationDate"]), uploadCertification);

export default router;
