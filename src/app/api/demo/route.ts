import { NextResponse } from "next/server";
import { DEMO_FLOOR_PLANS } from "@/lib/demo/floor-plans";

export async function GET() {
  return NextResponse.json({ demos: DEMO_FLOOR_PLANS });
}

