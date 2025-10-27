import { type NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature") || "";
  const body = await req.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 400 },
    );
  }

  console.log(`📦 Received event: ${event.type}`);

  const permittedEvents = [
    "checkout.session.completed",
    "invoice.payment_succeeded",
    "invoice.payment_failed",
    "customer.subscription.created",
    "customer.subscription.updated",
    "customer.subscription.deleted",
  ];

  if (!permittedEvents.includes(event.type)) {
    console.log(`⚠️ Unhandled event type: ${event.type}`);
    return NextResponse.json({ message: "Event ignored" }, { status: 200 });
  }

  try {
    switch (event.type) {
      // ---------- CHECKOUT ----------
      case "checkout.session.completed":
        {
          // 1️⃣ Map userId với Stripe customerId
          // 2️⃣ Lưu subscriptionId, priceId, startDate, endDate vào DB
          const session = event.data.object as Stripe.Checkout.Session;
          const userId = session.metadata?.userId;

          if (userId) {
            const subscription = await stripe.subscriptions.retrieve(
              session.subscription as string,
            );

            console.log("✅ Checkout completed:");
            console.log({
              userId: session.metadata?.userId,
              sessionId: session.id,
              customer: session.customer,
              subscription: session.subscription,
              email: session.customer_email,
              status: session.payment_status,
              periodStart: subscription.items.data[0].current_period_start,
              periodEnd: subscription.items.data[0].current_period_end,
            });

            // await db.user.update({
            //   where: { id: userId },
            //   data: {
            //     stripeSubscriptionId: subscription.id,
            //     stripePriceId: priceId,
            //     stripeCurrentPeriodEnd: new Date(
            //       subscription.items.data[0].current_period_end * 1000
            //     ),
            //     plan: priceId === "premium" ? "premium" : "pro",
            //   },
            // })
          }
        }
        /**
         * 💰 Khi hóa đơn thanh toán subscription thành công
         * (bao gồm cả lần đầu và các lần renew)
         */
        break;

      // ---------- INVOICE ----------
      case "invoice.payment_succeeded": {
        // 1️⃣ Gia hạn subscription trong DB
        // 2️⃣ Cập nhật ngày hết hạn mới
        const invoice = event.data.object as Stripe.Invoice;

        console.log("💰 Invoice payment succeeded:");
        console.log({
          invoiceId: invoice.id,
          customerId: invoice.customer,
          amountPaid: invoice.amount_paid / 100,
          currency: invoice.currency,
        });

        break;
      }

      case "invoice.payment_failed": {
        // 1️⃣ Đánh dấu trạng thái "past_due" trong DB
        // 2️⃣ Có thể gửi email nhắc user nạp tiền
        const invoice = event.data.object as Stripe.Invoice;

        console.log("❌ Invoice payment failed:");
        console.log({
          invoiceId: invoice.id,
        });
        break;
      }

      // ---------- SUBSCRIPTION ----------
      case "customer.subscription.created": {
        // 1️⃣ Lưu vào DB: userId, priceId, startDate, endDate
        const sub = event.data.object;
        console.log("🆕 Subscription created:", sub.id);
        break;
      }

      case "customer.subscription.updated": {
        // 1️⃣ Update DB khi user upgrade/downgrade plan
        // 2️⃣ Hoặc khi Stripe retry payment (status thay đổi)
        // Check subscription.status = "past_due" hoặc "active"
        const subscription = event.data.object as Stripe.Subscription;

        console.log("💰 Subscription updated:");
        console.log({
          subscriptionId: subscription.id,
          customerId: subscription.customer,
          status: subscription.status,
          periodStart: subscription.items.data[0].current_period_start,
          periodEnd: subscription.items.data[0].current_period_end,
        });

        // const user = await db.user.findFirst({
        //   where: { stripeCustomerId: customerId },
        // })

        // if (user) {
        //   await db.user.update({
        //     where: { id: user.id },
        //     data: {
        //       stripeCurrentPeriodEnd: new Date(
        //         subscription.items.data[0].current_period_end * 1000
        //       ),
        //       plan:
        //         subscription.status === "active"
        //           ? user.stripePriceId === "premium"
        //             ? "premium"
        //             : "pro"
        //           : "free",
        //     },
        //   })
        // }
        break;
      }

      case "customer.subscription.deleted": {
        // 1️⃣ Hủy gói user trong DB (status = canceled)
        // 2️⃣ Dừng quyền truy cập premium
        const subscription = event.data.object as Stripe.Subscription;

        console.log("❌ Subscription canceled:");
        console.log({
          subscriptionId: subscription.id,
          customerId: subscription.customer,
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
          status: subscription.status,
        });

        // const user = await db.user.findFirst({
        //   where: { stripeCustomerId: customerId },
        // })

        // if (user) {
        //   await db.user.update({
        //     where: { id: user.id },
        //     data: {
        //       stripeSubscriptionId: null,
        //       stripePriceId: null,
        //       stripeCurrentPeriodEnd: null,
        //       plan: "free",
        //     },
        //   })
        // }

        // 👉 Hủy quyền truy cập, gỡ premium flag, v.v.
        // (nếu có subscription record cho user rồi → update, nếu chưa có → tạo mới)
        break;
      }

      default:
        console.log(`⚠️ Unhandled event type: ${event.type}`);
    }
  } catch (error) {
    console.error(`🚨 Error handling event ${event.type}:`, error);
    return NextResponse.json(
      { message: "Webhook handler failed" },
      { status: 500 },
    );
  }
}
