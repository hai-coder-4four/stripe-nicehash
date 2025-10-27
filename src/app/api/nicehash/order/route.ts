import { type NextRequest, NextResponse } from "next/server";
import { nicehashRequest } from "@/lib/nicehash";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { algorithm, market, price, limit, amount, poolId } = body;

    if (!algorithm || !price || !limit || !amount || !poolId) {
      return NextResponse.json({ error: "Missing params" }, { status: 400 });
    }

    // 📡 Gửi lệnh tạo order
    const data = await nicehashRequest(
      "POST",
      "/main/api/v2/hashpower/order",
      {},
      {
        algorithm,
        market, // "EU" hoặc "USA"
        price,
        limit,
        amount,
        poolId,
        type: "STANDARD",
        subType: "STANDARD",
      },
    );

    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    );
  }
}
