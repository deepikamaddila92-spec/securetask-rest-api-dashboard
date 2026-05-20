import mongoose from "mongoose";

let isConnected = false;

export async function connectDB(): Promise<boolean> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn("⚠️ MONGODB_URI is not defined. Server will run using internal state management.");
    isConnected = false;
    return false;
  }

  try {
    // Avoid double connections
    if (mongoose.connection.readyState >= 1) {
      isConnected = true;
      return true;
    }

    const options = {
      serverSelectionTimeoutMS: 5000, // 5 seconds instead of default 30s
      connectTimeoutMS: 5000,
    };

    await mongoose.connect(uri, options);
    isConnected = true;
    console.log("✅ Successfully connected to MongoDB Atlas Atlas cluster.");
    return true;
  } catch (error) {
    console.error("❌ Failed to connect to MongoDB Atlas cluster:", error);
    try {
      await mongoose.disconnect();
    } catch (discError) {
      // Ignore cleanup error if already closed
    }
    isConnected = false;
    return false;
  }
}

export function isDbConnected(): boolean {
  return isConnected && mongoose.connection.readyState === 1;
}
