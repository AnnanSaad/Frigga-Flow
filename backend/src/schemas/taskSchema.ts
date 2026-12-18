
import { z } from "zod";

export const createTaskSchema = z.object({
  incident: z.string().min(1),
  title: z.string().min(3),
  description: z.string().min(5)
});

export const updateTaskSchema = z.object({
  status: z.enum([
    "pending_approval",
    "approved",
    "in_progress",
    "completed",
    "rejected"
  ])
});
