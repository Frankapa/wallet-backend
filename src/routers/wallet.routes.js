import express from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {getWallet, deposit, withdraw, transfer} from "../controllers/wallet.controller.js";

const router = express.Router();

router.get("/", authenticate, getWallet);

router.post("/deposit", authenticate, deposit);

router.post("/withdraw", authenticate, withdraw);

router.post("/transfer", authenticate, transfer);

export default router;