import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";
import mongoose from "mongoose";

interface MongooseInfo {
  version: string;
  readyState: number;
  readyStateLabel: string;
  host?: string;
  name?: string;
}

interface DebugResult {
  timestamp: string;
  env: {
    MONGODB_URI_set: boolean;
    MONGODB_URI_preview: string;
    ALLOWED_EMAIL_DOMAIN: string;
    NODE_ENV: string | undefined;
  };
  mongoose: MongooseInfo;
  connect?: string;
  existingRumors?: number;
  countError?: string;
  write?: string | { status: string; insertedId: string; collection: string };
  cleanup?: string;
  likely_cause?: string;
}

// GET /api/debug
// Visit http://localhost:3000/api/debug to diagnose MongoDB issues
export async function GET() {
  const stateLabels = ["disconnected", "connected", "connecting", "disconnecting"];

  const mongooseInfo: MongooseInfo = {
    version: mongoose.version,
    readyState: mongoose.connection.readyState,
    readyStateLabel: stateLabels[mongoose.connection.readyState] ?? "unknown",
  };

  const result: DebugResult = {
    timestamp: new Date().toISOString(),
    env: {
      MONGODB_URI_set: !!process.env.MONGODB_URI,
      MONGODB_URI_preview: process.env.MONGODB_URI
        ? process.env.MONGODB_URI.replace(/:([^@]+)@/, ":****@")
        : "NOT SET",
      ALLOWED_EMAIL_DOMAIN: process.env.ALLOWED_EMAIL_DOMAIN ?? "NOT SET",
      NODE_ENV: process.env.NODE_ENV,
    },
    mongoose: mongooseInfo,
  };

  // Step 1 — connect
  try {
    await connectDB();
    result.connect = "✅ connectDB() succeeded";
    result.mongoose.host = mongoose.connection.host;
    result.mongoose.name = mongoose.connection.name;
  } catch (err: unknown) {
    result.connect = `❌ connectDB() failed: ${err instanceof Error ? err.message : String(err)}`;
    return NextResponse.json(result, { status: 500 });
  }

  // Step 2 — count existing documents
  try {
    result.existingRumors = await Rumor.countDocuments();
  } catch (err: unknown) {
    result.countError = `❌ ${err instanceof Error ? err.message : String(err)}`;
  }

  // Step 3 — test write then immediately delete
  try {
    const testRumor = await Rumor.create({
      authorClerkId:       "debug-test-user",
      authorName:          "Debug Test",
      title:               "DEBUG TEST — safe to delete",
      description:         "Created by /api/debug to verify writes work. Auto-deleted.",
      category:            "Other",
      isAnonymous:         false,
      aiSuggestedTag:      "Under Investigation",
      riskScore:           0,
      aiConfidence:        0,
      publicTag:           null,
      verificationSources: [],
      views:         0,
      pollVotes:     0,
      responseCount: 0,
      heatScore:     0,
    });

    result.write = {
      status:     "✅ Write succeeded",
      insertedId: testRumor._id.toString(),
      collection: "rumors",
    };

    await Rumor.findByIdAndDelete(testRumor._id);
    result.cleanup = "✅ Test document deleted";

  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    result.write = `❌ Write failed: ${msg}`;

    if (msg.includes("whitelist") || msg.includes("IP")) {
      result.likely_cause = "🔴 Atlas IP whitelist — go to Atlas → Network Access → Add 0.0.0.0/0";
    } else if (msg.includes("authentication") || msg.includes("auth failed")) {
      result.likely_cause = "🔴 Wrong DB username/password in MONGODB_URI";
    } else if (msg.includes("ENOTFOUND")) {
      result.likely_cause = "🔴 Cluster hostname wrong — check the cluster URL in MONGODB_URI";
    } else if (msg.includes("timed out")) {
      result.likely_cause = "🔴 Connection timeout — check Atlas IP whitelist or network";
    } else if (msg.includes("validation")) {
      result.likely_cause = "🔴 Mongoose schema validation failed — check required fields";
    }
  }

  return NextResponse.json(result, { status: 200 });
}