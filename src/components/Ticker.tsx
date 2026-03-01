import { connectDB } from "@/lib/mongodb";
import { Rumor } from "@/lib/models";
import { TickerClient } from "./TickerClient";

export async function Ticker() {
  try {
    await connectDB();
    const docs = await Rumor.find({ publicTag: { $ne: "Removed" } })
      .sort({ heatScore: -1 })
      .limit(5)
      .select("title heatScore")
      .lean();

    const items = docs.map((r) => ({
      title:     r.title as string,
      heatScore: r.heatScore as number,
    }));

    return <TickerClient items={items} />;
  } catch {
    return <div style={{ height:22, background:"var(--gold)" }} />;
  }
}