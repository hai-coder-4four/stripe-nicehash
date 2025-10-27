"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

const plans = [
  {
    id: "price_1SLKaUJeoqVDYSOz4ck34Rds",
    name: "Growth",
    description: "For small teams",
    price: 45,
  },
  {
    id: "price_1SLKbAJeoqVDYSOzxkRucpJG",
    name: "Enterprise",
    description: "Discuss Extended Benefits",
    price: 100,
  },
];

const Plans = () => {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleBuy = (priceId: string) => {
    setLoadingId(priceId);
    startTransition(async () => {
      try {
        const res = await fetch("/api/stripe/checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ priceId, userId: "haitran97" }),
        });

        const result = await res.json();
        if (result?.url) {
          window.location.href = result.url;
        } else {
          console.error("Error creating session:", result?.error);
          setLoadingId(null);
        }
      } catch (error) {
        console.error("Error creating session:", error);
        setLoadingId(null);
      }
    });
  };

  return (
    <div className="grid grid-cols-2 gap-4 max-w-2xl mx-auto">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className="flex flex-col gap-2 items-center justify-center bg-gray-100 p-4 border border-gray-200 rounded-lg text-center"
        >
          <h3 className="text-2xl font-bold">{plan.name}</h3>
          <p className="text-sm text-gray-500">{plan.description}</p>
          <p className="text-2xl font-bold">{plan.price}$</p>

          <p className="text-sm text-gray-500">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam,
            quos. Lorem ipsum dolor sit amet consectetur adipisicing elit.
            Quisquam, quos.
          </p>
          <Button
            onClick={() => handleBuy(plan.id)}
            disabled={isPending || loadingId === plan.id}
          >
            {loadingId === plan.id && isPending ? "Loading..." : "Buy"}
          </Button>
        </div>
      ))}
    </div>
  );
};

export default Plans;
