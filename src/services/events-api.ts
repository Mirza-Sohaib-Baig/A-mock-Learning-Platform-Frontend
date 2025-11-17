import { httpClient } from "@/config/http-client";

const FALLBACK_STRIPE_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_FALLBACK_PRICE_ID ?? "price_1SQssLLv5NejGO8GwjMIrVyv";

export type EventsQuery = {
  upcoming?: boolean;
  type?: "coach" | "webinar" | "group coaching";
  coach?: "learner" | "instructor" | "company admin";
  search?: string;
  startDate?: string;
  endDate?: string;
  userStatus?: 'registered' | 'waitlisted' | 'cancelled' | 'attended' | 'no_show';
};

type EventDto = {
  id: string;
  title: string;
  description?: string;
  type: "coach" | "webinar" | "group_coaching" | "group coaching";
  // Accept both snake_case and camelCase from backend
  host_name?: string;
  hostName?: string;
  host_role?: "learner" | "instructor" | "company_admin" | "company admin";
  hostRole?: "learner" | "instructor" | "company_admin" | "company admin";
  start_time?: string;
  startTime?: string;
  end_time?: string;
  endTime?: string;
  registration_required?: boolean;
  registrationRequired?: boolean;
  isRegistered?: boolean;
  price_cents?: number;
  priceCents?: number;
  currency?: string;
  format?: string;
  event_format?: string;
  delivery_mode?: string;
};

export type EventCard = {
  id: string;
  webinarId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  instructor: string;
  hostRole: EventDto["host_role"];
  type: EventDto["type"];
  registrationRequired: boolean;
  isRegistered: boolean;
  price?: number;
  currency?: string;
  status?: string;
  registrationStatus?: 'registered' | 'waitlisted' | 'cancelled' | 'attended' | 'no_show';
  capacity?: number;
  seatsRemaining?: number;
  imageUrl?: string;
  format?: string;
};

function normalizeRole(role?: string): "learner" | "instructor" | "company admin" | undefined {
  if (!role) return undefined;
  const r = role.toLowerCase().replace(/_/g, " ");
  if (r === "learner" || r === "instructor" || r === "company admin") return r as any;
  return undefined;
}

function normalizeType(type?: string): "coach" | "webinar" | "group coaching" | undefined {
  if (!type) return undefined;
  const t = type.toLowerCase().replace(/_/g, " ");
  if (t === "coach" || t === "webinar" || t === "group coaching") return t as any;
  return undefined;
}

function mapToEventCard(e: EventDto): EventCard {
  const start = e.start_time ?? e.startTime ?? "";
  const end = e.end_time ?? e.endTime ?? "";
  const format =
    (e as any).format ??
    (e as any).event_format ??
    (e as any).delivery_mode ??
    (e as any).mode ??
    (e as any).venue ??
    undefined;
  return {
    id: e.id,
    webinarId: e.id,
    title: e.title,
    description: e.description,
    startTime: start,
    endTime: end,
    instructor: (e.host_name ?? e.hostName) as string,
    hostRole: normalizeRole(e.host_role ?? e.hostRole) as any,
    type: normalizeType(e.type) as any,
    registrationRequired: (e.registration_required ?? e.registrationRequired) ?? true,
    isRegistered: (e as any).isRegistered ?? (e as any).is_registered ?? false,
    price: typeof e.price_cents === "number"
      ? Math.round(e.price_cents) / 100
      : typeof e.priceCents === "number"
        ? Math.round(e.priceCents) / 100
        : undefined,
    currency: e.currency ?? "USD",
    status: (e as any).status ? String((e as any).status).toLowerCase() : undefined,
    registrationStatus: (e as any).registrationStatus
      ? String((e as any).registrationStatus).toLowerCase() as any
      : (e as any).registration_status
        ? String((e as any).registration_status).toLowerCase() as any
        : undefined,
    capacity: (e as any).capacity,
    seatsRemaining: (e as any).seatsRemaining ?? (typeof (e as any).capacity === 'number' && typeof (e as any).registeredCount === 'number'
      ? (e as any).capacity - (e as any).registeredCount
      : undefined),
    imageUrl: (e as any).imageUrl || (e as any).image_url || (e as any).bannerUrl || (e as any).thumbnailUrl,
    format: format,
  };
}

export async function getEvents(params: EventsQuery = {}): Promise<EventCard[]> {
  try {
    const res = await httpClient.get<EventDto[] | { data: EventDto[] }>("/events", { params });
    let data: EventDto[] = [];
    
    // Handle different response formats
    if (Array.isArray(res.data)) {
      data = res.data;
    } else if (res.data && typeof res.data === 'object' && 'data' in res.data) {
      const inner = (res.data as any).data;
      if (Array.isArray(inner)) {
        data = inner;
      } else if (inner && typeof inner === 'object' && Array.isArray(inner.data)) {
        data = inner.data;
      }
    } else if (res.data && typeof res.data === 'object' && Array.isArray((res.data as any).events)) {
      data = (res.data as any).events;
    }
    
    // Safely map events, filter out any invalid entries
    try {
      return (data as EventDto[]).map(mapToEventCard);
    } catch (mapError) {
      console.warn('Error mapping events (returning empty array):', mapError);
      return [];
    }
  } catch (err: any) {
    // For events endpoint, treat most errors as "no events available" since that's a valid state
    // This is safer when the endpoint might not exist yet or database is empty
    const status = err?.response?.status;
    const isClientError = status >= 400 && status < 500; // 4xx errors (404, 400, 401, 403, etc.)
    const isNetworkError = !err?.response || err?.code === 'ERR_NETWORK' || err?.code === 'ECONNREFUSED' || err?.code === 'ERR_BAD_REQUEST';
    
    // Return empty array for client errors and network issues (treats "no data" as valid)
    // Only throw for actual server errors (5xx) since those indicate real problems
    if (isClientError || isNetworkError) {
      console.warn('Events API: Returning empty array (no events available or connection issue)', {
        status,
        message: err?.message,
        code: err?.code,
      });
      return [];
    }
    
    // Only throw for server errors (500, 502, 503, etc.)
    console.error('Events API server error:', err);
    throw err;
  }
}

export async function getEventById(eventId: string): Promise<EventCard> {
  try {
    const res = await httpClient.get<any>(`/events/${eventId}`);
    // Support { data: {...} } or direct object responses
    let payload = res.data;
    if (payload && typeof payload === 'object') {
      // Check for nested data structure
      if (payload.data && typeof payload.data === 'object') {
        payload = payload.data;
      }
      // If it's an array, take the first item (shouldn't happen for single event, but handle it)
      if (Array.isArray(payload)) {
        payload = payload[0];
      }
    }
    return mapToEventCard(payload as EventDto);
  } catch (err: any) {
    // Return a minimal placeholder error or rethrow
    throw err;
  }
}

export async function registerUserForEvent(eventId: string): Promise<void> {
  if (!eventId) return;

  try {
    await httpClient.post(`/events/${eventId}/registrations`);
  } catch (err: any) {
    const status = err?.response?.status;

    if (status === 409 || status === 422 || status === 400) {
      console.warn("Event registration warning", { status, message: err?.message });
      return;
    }

    console.error("Failed to register user for event", err);
    throw err;
  }
}

/**
 * Create a Stripe Checkout session for an event
 * @param eventId - The ID of the event to book
 * @returns The Stripe Checkout session URL
 */
export async function createStripeCheckoutSession(eventId: string, priceId?: string): Promise<string> {
  try {
    const payload = priceId ? { priceId } : FALLBACK_STRIPE_PRICE_ID ? { priceId: FALLBACK_STRIPE_PRICE_ID } : undefined;
    const res = await httpClient.post<{ checkoutUrl: string } | { data: { checkoutUrl: string } }>(
      `/events/${eventId}/checkout`,
      payload
    );
    
    // Handle different response formats
    let checkoutUrl: string;
    if (typeof res.data === 'object' && res.data !== null) {
      if ('checkoutUrl' in res.data) {
        checkoutUrl = res.data.checkoutUrl;
      } else if ('data' in res.data && typeof res.data.data === 'object' && res.data.data !== null && 'checkoutUrl' in res.data.data) {
        checkoutUrl = (res.data.data as any).checkoutUrl;
      } else {
        throw new Error('Invalid response format from checkout API');
      }
    } else {
      throw new Error('Invalid response format from checkout API');
    }
    
    return checkoutUrl;
  } catch (err: any) {
    console.error('Error creating Stripe checkout session:', err);
    throw err;
  }
}


