import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { markAsPaid } from "@/lib/cache";
import { track } from "@/lib/analytics";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Signature missing" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const zoouId = session.metadata?.zoouId;

    if (zoouId) {
      await markAsPaid(zoouId);
      await track("zoou_paid", { zoouId, amount: session.amount_total });
    }
  }

  return NextResponse.json({ received: true });
}
