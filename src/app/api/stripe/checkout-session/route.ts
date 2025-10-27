import { type NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { priceId, userId } = body;

    const origin = req.headers.get("origin") ?? "";

    // const subscriptions = await stripe.subscriptions.list({
    //   customer: customerId,
    //   status: "active",
    //   limit: 1,
    // });

    // if (subscriptions.data.length > 0) {
    //   return NextResponse.json(
    //     { error: "You already have an active subscription." },
    //     { status: 400 }
    //   );
    // }

    // 1️⃣ Kiểm tra xem user đã có stripeCustomerId chưa
    // Lấy userId tìm trong database
    //  const user = await db.user.findUnique({ where: { id: userId } });

    let customerId = null; // Nếu có stripeCustomerId rồi thì gắn vào đây

    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: {
          userId,
        },
      });

      customerId = customer.id;
      // Sau đó lưu customerId vào database
      // await db.user.update({
      //   where: { id: userId },
      //   data: { stripeCustomerId: customerId },
      // });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel`,
      metadata: {
        userId,
      },
    });

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: (error as { statusCode?: number }).statusCode || 500 },
    );
  }
}
