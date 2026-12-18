
import { Router } from "express";
import {
  createTask,
  getTasks,
  updateTask,
  recordVerification
} from "../controllers/taskController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  createTaskSchema,
  updateTaskSchema
} from "../schemas/taskSchema.js";

const router = Router();

router.get("/", getTasks);
router.post("/", validateRequest(createTaskSchema), createTask);
router.patch("/:id", validateRequest(updateTaskSchema), updateTask);
router.patch("/:id/verification", recordVerification);

export default router;
