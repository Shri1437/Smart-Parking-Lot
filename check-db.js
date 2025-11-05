#!/usr/bin/env node

/**
 * Quick verification script to check if MongoDB is accessible
 */

import mongoose from "mongoose";
import { config } from "./src/config/config.js";

async function checkMongoDB() {
  console.log("\n🔍 Checking MongoDB Connection...\n");
  console.log(`📍 Connection URI: ${config.database.mongoUri}\n`);

  try {
    await mongoose.connect(config.database.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log("✅ MongoDB Connection Successful!\n");
    console.log("📊 Database Info:");
    console.log(`   - Database: ${config.database.dbName}`);
    console.log(`   - Host: ${mongoose.connection.host}`);
    console.log(`   - Port: ${mongoose.connection.port}\n`);

    await mongoose.disconnect();
    console.log("✨ Connection verified and closed.\n");
    console.log("💡 You can now run: npm run dev\n");
    process.exit(0);
  } catch (error) {
    console.log("❌ MongoDB Connection Failed!\n");
    console.log("Error:", error.message);
    console.log("\n💡 Solutions:");
    console.log("   1. Start MongoDB service");
    console.log("   2. Check MONGODB_URI in .env file");
    console.log("   3. See MONGODB_SETUP.md for detailed instructions\n");
    process.exit(1);
  }
}

checkMongoDB();
