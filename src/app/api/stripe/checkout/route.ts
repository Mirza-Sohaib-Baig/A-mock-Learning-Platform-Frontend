import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.warn("[Stripe] STRIPE_SECRET_KEY is not set. Checkout will fail until this is configured.");
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

export async function POST(request: Request) {
  if (!stripe) {
    return NextResponse.json({ error: "Stripe secret key is not configured." }, { status: 500 });
  }

  try {
    const { priceId, successUrl, cancelUrl, eventId } = await request.json();

    if (!priceId || typeof priceId !== "string") {
      return NextResponse.json({ error: "priceId is required." }, { status: 400 });
    }
    if (!successUrl || typeof successUrl !== "string") {
      return NextResponse.json({ error: "successUrl is required." }, { status: 400 });
    }
    if (!cancelUrl || typeof cancelUrl !== "string") {
      return NextResponse.json({ error: "cancelUrl is required." }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: eventId,
      metadata: eventId ? { eventId } : undefined,
    });

    return NextResponse.json({ sessionId: session.id, sessionUrl: session.url });
  } catch (error: any) {
    console.error("[Stripe] Checkout session creation failed:", error);
    return NextResponse.json({ error: error?.message ?? "Failed to create checkout session" }, { status: 500 });
  }
}

