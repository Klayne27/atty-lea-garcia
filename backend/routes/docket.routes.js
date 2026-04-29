import { Router } from "express";
import {
  createDocket,
  deleteDocket,
  getDocket,
  toggleDocket,
} from "../controllers/docket.controller";

const router = Router();

router.get("/docket", getDocket);
router.post("/docket", createDocket);
router.patch("/docket/:id", toggleDocket);
router.delete("/docket/:id", deleteDocket);

export default router;
