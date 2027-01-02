import { Router } from "express";
import { getStoreInfo } from "../controllers/publicContentController.js";

const router = Router();
router.get("/info", getStoreInfo);

export default router;