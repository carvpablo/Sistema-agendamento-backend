import { Router } from "express";
import { createLiveKitToken } from "../controllers/livekitController";

const router = Router();

router.post("/", createLiveKitToken);

export default router;
