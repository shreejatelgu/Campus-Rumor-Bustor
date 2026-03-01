import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";
import { DashboardClient } from "./DashboardClient";
import type { IRumor } from "@/types";

// Force dynamic so data is always fresh, but HTML arrives
// fully populated — no client waterfall on first load
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await connectDB();

  const docs = await Rumor.find({ publicTag: { $ne: "Removed" } })
    .sort({ heatScore: -1 })
    .limit(50)
    .lean();

  const initialRumors: IRumor[] = docs.map((r) => ({
    ...(r as object),
    _id:       r._id.toString(),
    createdAt: r.createdAt?.toString() ?? "",
    updatedAt: r.updatedAt?.toString() ?? "",
  })) as IRumor[];

  return <DashboardClient initialRumors={initialRumors} />;
}