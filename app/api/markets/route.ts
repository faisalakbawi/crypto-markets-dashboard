import { getFreshAssets } from "@/lib/markets";

export const dynamic = "force-dynamic";

export async function GET() {
  const { assets, stale } = await getFreshAssets();
  return Response.json({ stale, count: assets.length, assets });
}
