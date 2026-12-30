import { NextResponse } from "next/server";
import { getPostgresPool, isPostgresConfigured } from "../../lib/postgres";

export const dynamic = "force-dynamic";

// DBが自動停止（Neon Freeのscale to zero）しないよう、平日日中に定期的に
// 叩くための軽い確認用入口。データは返さない。
export async function GET() {
  if (!isPostgresConfigured()) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  try {
    await getPostgresPool().query("select 1");
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
