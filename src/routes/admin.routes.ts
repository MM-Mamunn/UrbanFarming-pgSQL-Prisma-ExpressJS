import { Router } from "express";
import { getVendors, approveVendor, verifyCertification, getAllUsers } from "../controllers/admin.controller";
import { authenticate, authorize } from "../middlewares/auth";

const router = Router();

/**
 * @swagger
 * /api/admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Get all users (Admin only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *     responses:
 *       200: { description: Users list }
 */
router.get("/users", authenticate, authorize("ADMIN"), getAllUsers);

/**
 * @swagger
 * /api/admin/vendors:
 *   get:
 *     tags: [Admin]
 *     summary: Get all vendors (Admin only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Vendors list }
 */
router.get("/vendors", authenticate, authorize("ADMIN"), getVendors);

/**
 * @swagger
 * /api/admin/vendors/{id}/approve:
 *   patch:
 *     tags: [Admin]
 *     summary: Approve or reject a vendor
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [APPROVED, REJECTED] }
 *     responses:
 *       200: { description: Vendor status updated }
 */
router.patch("/vendors/:id/approve", authenticate, authorize("ADMIN"), approveVendor);

/**
 * @swagger
 * /api/admin/certifications/{id}/verify:
 *   patch:
 *     tags: [Admin]
 *     summary: Verify or reject certification
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status: { type: string, enum: [VERIFIED, REJECTED] }
 *     responses:
 *       200: { description: Certification status updated }
 */
router.patch("/certifications/:id/verify", authenticate, authorize("ADMIN"), verifyCertification);

export default router;
