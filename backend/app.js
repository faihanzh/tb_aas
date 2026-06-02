import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import salesRoutes from "./routes/salesRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import { verifyToken } from "./middlewares/verifyToken.js";
import { roleMiddleware } from "./middlewares/roleMiddleware.js";

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json());

// ── Routes ──────────────────────────────────────────────
app.use("/auth", authRoutes);
app.use("/chat", chatRoutes);
app.use("/products", productRoutes);
app.use("/sales", salesRoutes);
app.use("/admin", adminRoutes);        // ← baru

// ── Misc ────────────────────────────────────────────────
app.get("/", (req, res) => res.json({ message: "API Running" }));

app.get("/profile", verifyToken, (req, res) =>
  res.json({ message: "Berhasil akses profile", user: req.user })
);

// ── Start ────────────────────────────────────────────────
app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);