import express from "express";
import cors from "cors";
import authRoutes from "./routers/auth.routes.js";
import walletRoutes from "./routers/wallet.routes.js";

const app = express();

app.use(cors());

app.use(express.json());

app.get("/", (req, res) =>{
    res.status(200).json({
        success: true,
        message: "Wallet API Running"
    });
});
app.use("/api/auth", authRoutes);
app.use("/api/wallet", walletRoutes);

export default app;