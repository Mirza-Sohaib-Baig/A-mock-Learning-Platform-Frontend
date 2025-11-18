import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  console.warn("[Stripe] STRIPE_SECRET_KEY is not set. Checkout will fail until this is configured.");
}

const stripe = stripeSecretKey ? new Stripe(stripeSecretKey) : null;

export async function POST(request: Request) {
  if (!stripe) {
    console.error("[Stripe] STRIPE_SECRET_KEY is not configured in environment variables");
    return NextResponse.json({ 
      error: "Stripe secret key is not configured. Please set STRIPE_SECRET_KEY environment variable." 
    }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { priceId, successUrl, cancelUrl, eventId } = body;

    console.log("[Stripe] Creating checkout session:", { priceId, eventId, hasSuccessUrl: !!successUrl, hasCancelUrl: !!cancelUrl });

    if (!priceId || typeof priceId !== "string") {
      return NextResponse.json({ error: "priceId is required and must be a string." }, { status: 400 });
    }
    if (!successUrl || typeof successUrl !== "string") {
      return NextResponse.json({ error: "successUrl is required and must be a string." }, { status: 400 });
    }
    if (!cancelUrl || typeof cancelUrl !== "string") {
      return NextResponse.json({ error: "cancelUrl is required and must be a string." }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: eventId,
      metadata: eventId ? { eventId } : undefined,
    });

    console.log("[Stripe] Checkout session created successfully:", session.id);
    return NextResponse.json({ sessionId: session.id, sessionUrl: session.url });
  } catch (error: any) {
    console.error("[Stripe] Checkout session creation failed:", {
      message: error?.message,
      type: error?.type,
      code: error?.code,
      statusCode: error?.statusCode,
      raw: error,
    });
    
    // Provide more detailed error messages
    let errorMessage = "Failed to create checkout session";
    if (error?.type === "StripeInvalidRequestError") {
      errorMessage = error.message || "Invalid request to Stripe API";
    } else if (error?.message) {
      errorMessage = error.message;
    }
    
    return NextResponse.json({ 
      error: errorMessage,
      details: process.env.NODE_ENV === "development" ? {
        type: error?.type,
        code: error?.code,
        statusCode: error?.statusCode,
      } : undefined,
    }, { status: 500 });
  }
}

