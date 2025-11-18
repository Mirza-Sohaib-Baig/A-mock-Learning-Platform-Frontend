# Stripe Checkout Revert Guide

This document provides detailed instructions on how to restore the Stripe checkout functionality after temporarily bypassing it for direct event registration.

## Overview

The Stripe checkout code was temporarily commented out to allow direct event registration without payment processing. All the original code has been preserved in comments, making it easy to restore.

## Files Modified

The following files were modified to bypass Stripe checkout:

1. `src/app/(dashboard)/events/page.tsx`
2. `src/app/(dashboard)/events/[eventId]/page.tsx`

## Changes Summary

### What Was Changed

- **Stripe checkout flow**: Commented out all Stripe API calls and payment processing
- **Direct registration**: Added direct calls to `registerUserForEvent()` API
- **Query invalidation**: Added query invalidation to refresh event data after registration
- **Success messaging**: Changed from redirect to Stripe to showing success alert

### What Was Added

- Direct registration call: `await registerUserForEvent(eventId)`
- Query invalidation: `queryClient.invalidateQueries()` calls
- Success alert: `alert("Successfully registered for the event!")`

---

## Step-by-Step Revert Instructions

### File 1: `src/app/(dashboard)/events/page.tsx`

#### Location: `EventList` component, `handleConfirm` function (around line 381)

**Current Code (Bypassed):**
```typescript
const handleConfirm = async () => {
  if (!selectedEvent) return;

  // TEMPORARILY BYPASSING STRIPE CHECKOUT - Direct registration
  setIsProcessingCheckout(true);

  try {
    // Directly register user for the event
    await registerUserForEvent(selectedEvent.id);
    
    // Invalidate queries to refresh the event data
    await queryClient.invalidateQueries({ queryKey: ["events"] });
    await queryClient.invalidateQueries({ queryKey: ["event", selectedEvent.id] });

    setIsModalOpen(false);
    setSelectedEvent(null);
    
    // Show success message
    alert("Successfully registered for the event!");
  } catch (error: any) {
    console.error("Registration error:", error);
    alert(error?.message || "Failed to register for event. Please try again.");
    setIsProcessingCheckout(false);
  }

  /* STRIPE CHECKOUT CODE - TEMPORARILY COMMENTED OUT
  ... (commented code)
  */
};
```

**To Restore:**

1. **Remove the direct registration code** (lines with `registerUserForEvent`, query invalidation, and success alert)

2. **Uncomment the Stripe checkout code** (remove the `/*` and `*/` comment markers)

3. **Restore the original function** to look like this:

```typescript
const handleConfirm = async () => {
  if (!selectedEvent) return;

  const priceId = (selectedEvent as any)?.stripePriceId || fallbackPriceId;
  if (!priceId) {
    alert("Stripe price not configured. Please try again later.");
    return;
  }

  setIsProcessingCheckout(true);

  try {
    if (typeof window === "undefined") {
      throw new Error("Window is undefined");
    }

    const buildUrl = (base: string | undefined, paymentStatus: "success" | "cancelled", eventId?: string) => {
      const origin = window.location.origin;
      const url = base
        ? (base.startsWith("http") ? new URL(base) : new URL(base, origin))
        : new URL(`${origin}/events`);
      url.searchParams.set("payment", paymentStatus);
      if (eventId) {
        url.searchParams.set("eventId", eventId);
      }
      return url.toString();
    };

    const successUrl = buildUrl(process.env.NEXT_PUBLIC_STRIPE_SUCCESS_URL, "success", selectedEvent.id);
    const cancelUrl = buildUrl(process.env.NEXT_PUBLIC_STRIPE_CANCEL_URL, "cancelled");

    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        priceId,
        eventId: selectedEvent.id,
        successUrl,
        cancelUrl,
      }),
    });

    if (!response.ok) {
      console.error("Failed to create Stripe checkout session", response.status, await response.text());
      throw new Error("Unable to initiate checkout session.");
    }

    const { sessionUrl } = await response.json();

    if (!sessionUrl) {
      throw new Error("Checkout session response missing URL.");
    }

    setIsModalOpen(false);
    window.location.href = sessionUrl;
  } catch (error: any) {
    console.error("Checkout error:", error);
    alert(error?.message || "Failed to initiate payment. Please try again.");
    setIsProcessingCheckout(false);
    setSelectedEvent(null);
  }
};
```

**Note:** The `queryClient` variable should remain in the component (it was added to fix an error, but it's not used in the Stripe flow). You can optionally remove it if you want, but keeping it won't cause issues.

---

### File 2: `src/app/(dashboard)/events/[eventId]/page.tsx`

#### Location: `EventDetailsPage` component, `handleConfirm` function (around line 60)

**Current Code (Bypassed):**
```typescript
const handleConfirm = async () => {
  if (!event) return;

  // TEMPORARILY BYPASSING STRIPE CHECKOUT - Direct registration
  setIsProcessingCheckout(true);

  try {
    // Directly register user for the event
    await registerUserForEvent(event.id);
    
    // Invalidate queries to refresh the event data
    await queryClient.invalidateQueries({ queryKey: ["events"] });
    await queryClient.invalidateQueries({ queryKey: ["event", event.id] });

    setIsModalOpen(false);
    
    // Show success message
    alert("Successfully registered for the event!");
  } catch (error: any) {
    console.error("Registration error:", error);
    alert(error?.message || "Failed to register for event. Please try again.");
    setIsProcessingCheckout(false);
  }

  /* STRIPE CHECKOUT CODE - TEMPORARILY COMMENTED OUT
  ... (commented code)
  */
};
```

**To Restore:**

1. **Remove the direct registration code** (lines with `registerUserForEvent`, query invalidation, and success alert)

2. **Uncomment the Stripe checkout code** (remove the `/*` and `*/` comment markers)

3. **Restore the original function** to look like this:

```typescript
const handleConfirm = async () => {
  if (!event) return;

  const priceId = (event as any)?.stripePriceId || fallbackPriceId;
  if (!priceId) {
    alert("Stripe price not configured. Please try again later.");
    return;
  }

  setIsProcessingCheckout(true);

  try {
    if (typeof window === "undefined") {
      throw new Error("Window is undefined");
    }

    const buildUrl = (base: string | undefined, paymentStatus: "success" | "cancelled", eventIdParam?: string) => {
      const origin = window.location.origin;
      const url = base
        ? (base.startsWith("http") ? new URL(base) : new URL(base, origin))
        : new URL(`${origin}/events`);
      url.searchParams.set("payment", paymentStatus);
      if (eventIdParam) {
        url.searchParams.set("eventId", eventIdParam);
      }
      return url.toString();
    };

    const successUrl = buildUrl(fallbackSuccessUrl, "success", event.id);
    const cancelUrl = buildUrl(fallbackCancelUrl, "cancelled");

    const response = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        priceId,
        eventId: event.id,
        successUrl,
        cancelUrl,
      }),
    });

    if (!response.ok) {
      console.error("Failed to create Stripe checkout session", response.status, await response.text());
      throw new Error("Unable to initiate checkout session.");
    }

    const { sessionUrl } = await response.json();

    if (!sessionUrl) {
      throw new Error("Checkout session response missing URL.");
    }

    setIsModalOpen(false);
    window.location.href = sessionUrl;
  } catch (error: any) {
    console.error("Checkout error:", error);
    alert(error?.message || "Failed to initiate payment. Please try again.");
    setIsProcessingCheckout(false);
  }
};
```

**Note:** The imports for `registerUserForEvent` and `useQueryClient` can be removed if they're not used elsewhere, but keeping them won't cause issues.

---

## Quick Revert Checklist

- [ ] Open `src/app/(dashboard)/events/page.tsx`
- [ ] Find the `handleConfirm` function in the `EventList` component
- [ ] Remove the direct registration code block (lines with `registerUserForEvent`, `queryClient.invalidateQueries`, and success alert)
- [ ] Uncomment the Stripe checkout code block (remove `/*` and `*/`)
- [ ] Open `src/app/(dashboard)/events/[eventId]/page.tsx`
- [ ] Find the `handleConfirm` function in the `EventDetailsPage` component
- [ ] Remove the direct registration code block
- [ ] Uncomment the Stripe checkout code block
- [ ] Test the booking flow to ensure Stripe checkout works
- [ ] Verify environment variables are set (`STRIPE_SECRET_KEY` in backend, `NEXT_PUBLIC_STRIPE_FALLBACK_PRICE_ID` in frontend)

---

## Environment Variables Required

Make sure these environment variables are set for Stripe checkout to work:

### Backend (`.env` or `.env.local`):
```
STRIPE_SECRET_KEY=sk_test_...  # Your Stripe secret key
```

### Frontend (`.env.local` or `.env`):
```
NEXT_PUBLIC_STRIPE_FALLBACK_PRICE_ID=price_1SQssLLv5NejGO8GwjMIrVyv
NEXT_PUBLIC_STRIPE_SUCCESS_URL=http://localhost:3000/events  # Optional
NEXT_PUBLIC_STRIPE_CANCEL_URL=http://localhost:3000/events   # Optional
```

---

## Testing After Revert

1. **Test the booking flow:**
   - Navigate to Events page
   - Click "Book Now" on an event
   - Click "Confirm" in the modal
   - Should redirect to Stripe checkout page

2. **Test success flow:**
   - Complete payment in Stripe (use test card: 4242 4242 4242 4242)
   - Should redirect back to events page with success message

3. **Test cancel flow:**
   - Start checkout process
   - Click cancel in Stripe
   - Should redirect back to events page

4. **Check server logs:**
   - Verify no errors in console
   - Check that Stripe API calls are being made

---

## Additional Notes

- The `queryClient` variable in `EventList` component was added to fix a bug and should remain (it doesn't interfere with Stripe flow)
- All original Stripe code is preserved in comments, so you can easily copy-paste it back
- The direct registration code can be completely removed once Stripe is restored
- Make sure your Stripe account is properly configured with the correct price IDs

---

## Troubleshooting

If Stripe checkout doesn't work after reverting:

1. **Check environment variables:**
   - Verify `STRIPE_SECRET_KEY` is set in backend
   - Verify `NEXT_PUBLIC_STRIPE_FALLBACK_PRICE_ID` is set in frontend

2. **Check Stripe API route:**
   - File: `src/app/api/stripe/checkout/route.ts`
   - Should return `{ sessionId, sessionUrl }` on success

3. **Check browser console:**
   - Look for any JavaScript errors
   - Check network tab for failed API calls

4. **Check server logs:**
   - Look for Stripe API errors
   - Verify the price ID exists in your Stripe account

---

## Support

If you encounter issues during the revert process:
1. Check the commented code blocks - they contain the exact original implementation
2. Compare with git history if available
3. Ensure all imports are correct
4. Verify the API route handler is working

---

**Last Updated:** [Current Date]
**Version:** 1.0

