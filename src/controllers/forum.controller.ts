import { Response } from "express";
import prisma from "../config/prisma";
import { sendSuccess, sendError, sendPaginated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

export async function createPost(req: AuthRequest, res: Response) {
  try {
    const { title, postContent } = req.body;
    const post = await prisma.communityPost.create({
      data: { userId: req.user!.id, title, postContent },
    });
    return sendSuccess(res, post, "Post created successfully", 201);
  } catch (error) {
    return sendError(res, "Failed to create post", 500);
  }
}

export async function getPosts(req: AuthRequest, res: Response) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      prisma.communityPost.findMany({
        skip,
        take: limit,
        include: { user: { select: { id: true, name: true } } },
        orderBy: { postDate: "desc" },
      }),
      prisma.communityPost.count(),
    ]);

    return sendPaginated(res, posts, total, page, limit, "Posts retrieved");
  } catch (error) {
    return sendError(res, "Failed to retrieve posts", 500);
  }
}

export async function deletePost(req: AuthRequest, res: Response) {
  try {
    const post = await prisma.communityPost.findUnique({ where: { id: req.params.id } });
    if (!post) return sendError(res, "Post not found", 404);
    if (post.userId !== req.user!.id && req.user!.role !== "ADMIN") {
      return sendError(res, "Not authorized", 403);
    }

    await prisma.communityPost.delete({ where: { id: req.params.id } });
    return sendSuccess(res, null, "Post deleted");
  } catch (error) {
    return sendError(res, "Failed to delete post", 500);
  }
}
