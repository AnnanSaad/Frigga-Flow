
import { Router } from "express";
import {
  getMappings,
  createMapping,
  updateMapping,
  deleteMapping
} from "../controllers/repositoryMappingController.js";

const router = Router();

router.get("/", getMappings);
router.post("/", createMapping);
router.patch("/:id", updateMapping);
router.delete("/:id", deleteMapping);

export default router;
