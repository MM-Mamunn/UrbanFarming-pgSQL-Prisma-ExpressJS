import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";
import { Server } from "socket.io";
import swaggerUi from "swagger-ui-express";

import { config } from "./config";
import { swaggerSpec } from "./config/swagger";
import { generalLimiter } from "./middlewares/rateLimiter";
import { setSocketIO } from "./controllers/plant.controller";

// Routes
import authRoutes from "./routes/auth.routes";
import adminRoutes from "./routes/admin.routes";
import vendorRoutes from "./routes/vendor.routes";
import produceRoutes from "./routes/produce.routes";
import rentalRoutes from "./routes/rental.routes";
import orderRoutes from "./routes/order.routes";
import forumRoutes from "./routes/forum.routes";
import plantRoutes from "./routes/plant.routes";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

// Inject Socket.io into plant controller
setSocketIO(io);

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());
app.use(generalLimiter);

// API Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/vendor", vendorRoutes);
app.use("/api/produces", produceRoutes);
app.use("/api/rental-spaces", rentalRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/posts", forumRoutes);
app.use("/api/plants", plantRoutes);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Urban Farming API is running", timestamp: new Date().toISOString() });
});

// Socket.io connection
io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);
  socket.on("disconnect", () => console.log(`Client disconnected: ${socket.id}`));
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Internal server error" });
});

httpServer.listen(config.port, () => {
  console.log(`🌱 Urban Farming API running on http://localhost:${config.port}`);
  console.log(`📚 API Docs: http://localhost:${config.port}/api-docs`);
});

export default app;
