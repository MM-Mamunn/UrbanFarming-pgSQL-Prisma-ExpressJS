import { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/response";

export function validateBody(requiredFields: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const missing = requiredFields.filter((f) => !req.body[f] && req.body[f] !== 0);
    if (missing.length > 0) {
      return sendError(res, "Validation failed", 400, {
        missingFields: missing,
      });
    }
    next();
  };
}
