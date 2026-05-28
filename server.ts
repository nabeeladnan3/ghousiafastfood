import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { apiRouter } from "./src/backend/api";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

  // Logging middleware
  app.use((req, res, next) => {
    console.log(`[Ghausia Backend Log] ${req.method} request received: ${req.url}`);
    next();
  });

  // Setup middleware with high payload limits to easily handle base64 image uploads during administration
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Mount API router
  app.use("/api", apiRouter);

  // Health-check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "alive", message: "New Ghousia Fast Food backend is online and cooking!" });
  });

  // Hot module replacement or production serving
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode serving static dist files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`New Ghousia Fast Food Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Ghausia Fullstack Server Engine", err);
});
