import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "❌  MONGODB_URI is not defined. Add it to .env.local:\n" +
    "    MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/campus-rumor-buster"
  );
}

// Global cache reused across hot-reloads in dev and across API route invocations
declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
}

const cached = global._mongooseCache ?? { conn: null, promise: null };
global._mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  // Return existing connection immediately
  if (cached.conn) return cached.conn;

  // Reuse in-flight connection promise
  if (!cached.promise) {
    console.log("🔌  Connecting to MongoDB…");
    cached.promise = mongoose
      .connect(MONGODB_URI!, {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      })
      .then((m) => {
        console.log("✅  MongoDB connected:", m.connection.host);
        return m;
      })
      .catch((err) => {
        console.error("❌  MongoDB connection failed:", err.message);
        cached.promise = null; // Allow retry on next request
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}