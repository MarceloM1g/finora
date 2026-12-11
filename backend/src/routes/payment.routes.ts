import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createPayment,
  deletePayment,
  getPayments,
  updatePayment,
  finalizePayment,
  cancelPayment,
  reopenOs,
} from "../controllers/payment.controller.js";

const router = Router();

router.post("/", authMiddleware, createPayment);
router.get("/", authMiddleware, getPayments);
router.delete("/:id", authMiddleware, deletePayment);
router.put("/:id", authMiddleware, updatePayment);
router.patch("/:id/finalize", authMiddleware, finalizePayment);
router.patch("/:id/cancel", authMiddleware, cancelPayment);
router.patch("/:id/reopen", authMiddleware, reopenOs);

export default router;
