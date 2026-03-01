import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";

export async function GET() {
  const { userId } = auth();
  if (!userId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const user = await currentUser();
  if (user?.publicMetadata?.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await connectDB();
  const [total, pendingReview, highRisk, byTag] = await Promise.all([
    Rumor.countDocuments({}),
    Rumor.countDocuments({ publicTag: null }),
    Rumor.countDocuments({ riskScore: { $gte: 70 } }),
    Rumor.aggregate([{ $group: { _id: "$publicTag", count: { $sum: 1 } } }]),
  ]);

  return NextResponse.json({ total, pendingReview, highRisk, byTag });
}
