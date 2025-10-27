/** biome-ignore-all lint/suspicious/noExplicitAny: <> */
"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { nicehashRequest } from "@/lib/nicehash";

const BuyContainer = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleBuy = async () => {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch("/api/nicehash/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          algorithm: "SHA256",
          market: "EU",
          price: 0.5, // giá BTC/TH/day
          limit: 10, // tốc độ giới hạn (TH/s)
          amount: 0.01, // tổng BTC bạn muốn chi
          poolId: 123456, // pool ID lấy từ API Get Pools
        }),
      });
      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.log((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const getPools = useCallback(async () => {
    try {
      const pools = await nicehashRequest("GET", "/pools");
      console.log(pools);
    } catch (err) {
      console.log((err as Error).message);
    }
  }, []);

  useEffect(() => {
    getPools();
  }, [getPools]);

  return (
    <div className="p-8 space-y-4">
      <h1 className="text-2xl font-semibold">Mua Hashpower Package</h1>
      <Button
        onClick={handleBuy}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded"
      >
        {loading ? "Đang tạo order..." : "Tạo Order"}
      </Button>

      {result && (
        <pre className="bg-gray-100 p-4 rounded">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
    </div>
  );
};

export default BuyContainer;
