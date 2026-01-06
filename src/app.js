import express from "express";

import tenantRoutes from "./routes/tenant.routes.js";
import templateRoutes from "./routes/templates.js";
import sendRoutes from "./routes/send.js";

const app = express();

app.use(express.json());

// 🔐 API routes
app.use("/api/tenants", tenantRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api", sendRoutes);

export default app;
