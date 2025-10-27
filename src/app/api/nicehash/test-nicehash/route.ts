import { NextResponse } from "next/server";
import { nicehashRequest } from "@/lib/nicehash";

export async function GET() {
  try {
    const data = await nicehashRequest("GET", "/hashpower/orderBook", {
      algorithm: "X16R",
      page: "0",
      size: "10",
    });

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    );
  }
}
