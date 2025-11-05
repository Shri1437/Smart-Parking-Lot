import { startServer } from "./app.js";

/**
 * Entry point for the application
 */
startServer().catch((error) => {
  console.error("Failed to start application:", error);
  process.exit(1);
});
