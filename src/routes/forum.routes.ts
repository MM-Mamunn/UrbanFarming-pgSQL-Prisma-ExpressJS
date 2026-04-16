import { Router } from "express";
import { createPost, getPosts, deletePost } from "../controllers/forum.controller";
import { authenticate } from "../middlewares/auth";
import { validateBody } from "../middlewares/validate";

const router = Router();

/**
 * @swagger
 * /api/posts:
 *   post:
 *     tags: [Forum]
 *     summary: Create a community post
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, postContent]
 *             properties:
 *               title: { type: string }
 *               postContent: { type: string }
 *     responses:
 *       201: { description: Post created }
 */
router.post("/", authenticate, validateBody(["title", "postContent"]), createPost);

/**
 * @swagger
 * /api/posts:
 *   get:
 *     tags: [Forum]
 *     summary: Get community posts (paginated)
 *     parameters:
 *       - { in: query, name: page, schema: { type: integer } }
 *       - { in: query, name: limit, schema: { type: integer } }
 *     responses:
 *       200: { description: Posts list }
 */
router.get("/", getPosts);

/**
 * @swagger
 * /api/posts/{id}:
 *   delete:
 *     tags: [Forum]
 *     summary: Delete a post (owner or Admin)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: string } }
 *     responses:
 *       200: { description: Post deleted }
 */
router.delete("/:id", authenticate, deletePost);

export default router;
