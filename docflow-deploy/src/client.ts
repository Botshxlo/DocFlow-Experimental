import { ConvexClient } from "convex/browser";
import * as dotenv from "dotenv";
import { api } from "../convex/_generated/api.js";

// Load environment variables
const envResult = dotenv.config({ path: ".env.local" });

const CLIENT_INIT_TIMESTAMP = new Date().toISOString();

console.log("🔧 Convex Client Initialization");
console.log(`⏰ Client Init Timestamp: ${CLIENT_INIT_TIMESTAMP}`);
console.log(`📁 Environment file: .env.local ${envResult.parsed ? '✅' : '❌'}`);

if (envResult.error) {
  console.warn("⚠️  .env.local file not found or error loading:", envResult.error.message);
} else {
  console.log(`📊 Loaded ${Object.keys(envResult.parsed || {}).length} environment variables`);
}

// Validate required environment variables
if (!process.env.CONVEX_URL) {
  console.error("❌ CONVEX_URL environment variable is required");
  throw new Error("CONVEX_URL environment variable is required");
}

console.log("🌐 Connecting to Convex...");
console.log(`🔗 Convex URL: ${process.env.CONVEX_URL}`);
console.log(`🏠 Environment: ${process.env.NODE_ENV || 'development'}`);

// Create Convex client
const startTime = Date.now();
export const convex = new ConvexClient(process.env["CONVEX_URL"]!);
const initTime = Date.now() - startTime;

console.log(`✅ Convex client created in ${initTime}ms\n`);

// Export API
export { api };

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log("🛑 Shutting down Convex client...");
  convex.close();
  console.log("✅ Convex client closed");
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log("🛑 Terminating Convex client...");
  convex.close();
  console.log("✅ Convex client closed");
  process.exit(0);
});