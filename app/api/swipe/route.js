import { recordSwipe } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  const out = recordSwipe(body?.profileId, body?.direction);
  if (out.error) return Response.json({ error: out.error }, { status: out.status });
  return Response.json(out);
}
