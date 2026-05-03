import { Router } from "express";
import {
  claimCoffee,
  updateClaimNotes,
//   getCoffeeClaims,
  updateCoffeeCredits,
} from "../controllers/coffee.controller.js";

const router = Router();

// router.get("/claims", getCoffeeClaims);
router.post("/claim", claimCoffee);
router.patch("/", updateCoffeeCredits);
router.patch("/claim/:claimId/notes", updateClaimNotes);

export default router;
