
import { z } from "zod";

export const createIncidentSchema = z.object({
  incidentId: z.string().min(3),
  title: z.string().min(3),
  description: z.string().min(5),
  severity: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  service: z.string().min(2),
  environment: z.string().default("production"),
  repository: z.string().min(2),
  commitHash: z.string().optional(),
  evidence: z.array(z.string()).optional(),
  mappingConfidence: z.number().min(0).max(1).optional()
});

export const updateIncidentSchema = z.object({
  status: z.enum(["open", "investigating", "resolved", "closed"]).optional(),
  severity: z.enum(["low", "medium", "high", "critical"]).optional()
});
