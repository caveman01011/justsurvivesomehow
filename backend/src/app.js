import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import userRoutes from "./routes/user.routes.js";
import regionRoutes from "./routes/region.routes.js";
import resourceRoutes from "./routes/resource.routes.js";
import shelterRoutes from "./routes/shelter.routes.js";
import logRoutes from "./routes/log.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "10kb" }));
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));

app.get("/", (_req, res) => res.json({ message: "JSS API" }));
app.use("/api/users", userRoutes);
app.use("/api/regions", regionRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/shelters", shelterRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/stats", statsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
