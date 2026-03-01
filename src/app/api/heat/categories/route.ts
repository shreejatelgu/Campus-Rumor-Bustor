import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";

// GET /api/heat/categories
export async function GET() {
  await connectDB();
  const categories = await Rumor.aggregate([
    { $match: { publicTag: { $ne: "Removed" } } },
    { $group: { _id: "$category", heat: { $sum: "$heatScore" }, count: { $sum: 1 } } },
    { $sort: { heat: -1 } },
    { $project: { _id: 0, category: "$_id", heat: 1, count: 1 } },
  ]);
  return NextResponse.json({ categories });
}
