import { refreshFromSource } from "@/lib/markets";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const n = await refreshFromSource();
    return Response.json({ ok: true, assets: n });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}
