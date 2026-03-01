import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { Rumor, RumorResponse } from "@/lib/models";
import { RumorDetailClient } from "./RumorDetailClient";
import type { IRumor, IResponse } from "@/types";

interface Props { params: { id: string } }

export default async function RumorDetailPage({ params }: Props) {
  await connectDB();

  // Increment view count
  const rumor = await Rumor.findByIdAndUpdate(
    params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).lean();

  if (!rumor) notFound();

  const responses = await RumorResponse.find({ rumorId: params.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <RumorDetailClient
      rumor={JSON.parse(JSON.stringify(rumor)) as IRumor}
      responses={JSON.parse(JSON.stringify(responses)) as IResponse[]}
    />
  );
}
