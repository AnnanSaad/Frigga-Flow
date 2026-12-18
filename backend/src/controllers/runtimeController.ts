
import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { processRuntimeEvent } from "../services/runtimeOrchestrator.js";

const runtimeEventSchema = z.object({
  incidentId: z.string().min(3),
  title: z.string().min(3),
  description: z.string().min(5),
  severity: z.enum(["low", "medium", "high", "critical"]).optional(),
  service: z.string().min(2),
  environment: z.string().optional(),
  repository: z.string().optional(),
  commitHash: z.string().optional(),
  evidence: z.array(z.string()).optional(),
  source: z.string().optional()
});

export async function receiveRuntimeEvent(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const parsed = runtimeEventSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid runtime event",
        errors: parsed.error.issues.map(issue => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      });
    }

    const result = await processRuntimeEvent(parsed.data);

    return res.status(result.duplicate ? 200 : 201).json({
      success: true,
      ...result
    });
  } catch (error) {
    next(error);
  }
}
