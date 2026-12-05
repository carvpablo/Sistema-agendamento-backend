import { Router } from "express";
import {
  createLiveKitToken,
  saveAgentSession,
} from "../controllers/livekitController";

const router = Router();

router.post("/token", createLiveKitToken);

router.post("/sessions", saveAgentSession);

export default router;
