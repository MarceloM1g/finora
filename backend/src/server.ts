import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import serviceRoutes from "./routes/service.routes.js";
import clientRoutes from "./routes/client.routes.js";
import paymentRoutes from "./routes/payment.routes.js";
import dashboardRoutes from "./routes/dashboard.route.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.get("/health", (_req, res) => {
  return res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

app.use(
  cors({
    origin: ["http://localhost:5173", "https://finora-phi-tawny.vercel.app"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRoutes);
app.use("/services", serviceRoutes);
app.use("/clients", clientRoutes);
app.use("/payments", paymentRoutes);
app.use("/dashboard", dashboardRoutes);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[STARTUP] Finora iniciado na porta ${PORT}`);
  console.log(`[STARTUP] Ambiente: ${process.env.NODE_ENV}`);
  console.log(`[STARTUP] Processo PID: ${process.pid}`);
});

process.on("uncaughtException", (error) => {
  console.error("[FATAL] Uncaught Exception:", error);
});

process.on("unhandledRejection", (reason) => {
  console.error("[FATAL] Unhandled Rejection:", reason);
});
