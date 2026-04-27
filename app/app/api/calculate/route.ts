import { NextRequest, NextResponse } from "next/server";
import { calculate } from "@/lib/calculate";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const cityName = body.cityName || "佛山";

    const results = await calculate(cityName);

    return NextResponse.json({
      success: true,
      count: results.length,
      results,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "计算失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
