
import { Router } from "express";
import { receiveRuntimeEvent } from "../controllers/runtimeController.js";

const router = Router();

router.post("/webhook", receiveRuntimeEvent);

export default router;
