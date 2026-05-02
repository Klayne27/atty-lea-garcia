import { Router } from "express";
import {
  createDocket,
  deleteDocket,
  getDocket,
  toggleDocket,
} from "../controllers/docket.controller.js";

const router = Router();

router.get("/", getDocket);
router.post("/", createDocket);
router.patch("/:id", toggleDocket);
router.delete("/:id", deleteDocket);

export default router;
