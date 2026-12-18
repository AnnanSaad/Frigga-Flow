
import { Router } from "express";
import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident
} from "../controllers/incidentController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  createIncidentSchema,
  updateIncidentSchema
} from "../schemas/incidentSchema.js";

const router = Router();

router.get("/", getIncidents);
router.post("/", validateRequest(createIncidentSchema), createIncident);
router.get("/:id", getIncidentById);
router.patch("/:id", validateRequest(updateIncidentSchema), updateIncident);

export default router;
