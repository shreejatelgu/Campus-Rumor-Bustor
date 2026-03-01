import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";

async function requireAdmin() {
  const { userId } = auth();
  if (!userId) return null;
  const user = await currentUser();
  if (user?.publicMetadata?.role !== "admin") return null;
  return userId;
}

// GET /api/admin/rumors
export async function GET() {
  const adminId = await requireAdmin();
  if (!adminId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const rumors = await Rumor.find({}).sort({ createdAt: -1 }).select("+authorClerkId").lean();
  return NextResponse.json({ rumors });
}
