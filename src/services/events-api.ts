import { httpClient } from "@/config/http-client";

const FALLBACK_STRIPE_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_FALLBACK_PRICE_ID ?? "price_1SQssLLv5NejGO8GwjMIrVyv";

export type EventsQuery = {
  upcoming?: boolean;
  type?: "coach" | "webinar" | "group_coaching";
  status?: "scheduled" | "completed" | "cancelled";
  hostRole?: "instructor" | "company_admin";
  q?: string; // Search query parameter
  search?: string; // Keep for backward compatibility
  startDate?: string;
  endDate?: string;
  userStatus?: 'registered' | 'waitlisted' | 'cancelled' | 'attended' | 'no_show';
  accessType?: "free" | "paid"; // Filter by access type (free or paid events)
  limit?: number;
  offset?: number;
};

export type EventsResponse = {
  data: EventCard[];
  total?: number;
  limit?: number;
  offset?: number;
};

type EventDto = {
  id: string;
  title: string;
  description?: string;
  type: "coach" | "webinar" | "group_coaching" | "group coaching";
  // Accept both snake_case and camelCase from backend
  host_id?: string;
  hostId?: string;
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
  attendees_count?: number;
  attendeesCount?: number;
  attendees?: string[];
  meeting_link?: string;
  meetingLink?: string;
  meeting_id?: string;
  meetingId?: string;
  meeting_passcode?: string;
  meetingPasscode?: string;
  meeting_platform?: string;
  meetingPlatform?: string;
  image_url?: string;
  imageUrl?: string;
  capacity?: number;
  seats_remaining?: number;
  seatsRemaining?: number;
  is_full?: boolean;
  isFull?: boolean;
  visibility?: string;
  status?: string;
  format?: string;
  event_format?: string;
  delivery_mode?: string;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
  participants?: Participant[];
};

export type Participant = {
  userId: string;
  username?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string | null;
  registeredAt?: string;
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
  accessType?: "free" | "paid";
  status?: string;
  registrationStatus?: 'registered' | 'waitlisted' | 'cancelled' | 'attended' | 'no_show';
  attendeesCount?: number;
  attendees?: string[];
  meetingLink?: string | null;
  meetingPlatform?: string | null;
  capacity?: number;
  seatsRemaining?: number;
  imageUrl?: string;
  format?: string;
  participants?: Participant[];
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
    price: typeof (e as any).price === "number"
      ? (e as any).price
      : typeof e.price_cents === "number"
        ? Math.round(e.price_cents) / 100
        : typeof e.priceCents === "number"
          ? Math.round(e.priceCents) / 100
          : undefined,
    currency: e.currency ?? "USD",
    accessType: (e as any).accessType as "free" | "paid" | undefined,
    status: (e as any).status ? String((e as any).status).toLowerCase() : undefined,
    registrationStatus: (e as any).registrationStatus
      ? String((e as any).registrationStatus).toLowerCase() as any
      : (e as any).registration_status
        ? String((e as any).registration_status).toLowerCase() as any
        : undefined,
    attendeesCount: e.attendees_count ?? e.attendeesCount ?? (e.attendees ? e.attendees.length : undefined),
    attendees: e.attendees,
    meetingLink: (e as any).meetingLink ?? (e as any).meeting_link ?? null,
    meetingPlatform: (e as any).meetingPlatform ?? (e as any).meeting_platform ?? null,
    capacity: (e as any).capacity,
    seatsRemaining: (e as any).seatsRemaining ?? (typeof (e as any).capacity === 'number' && typeof (e as any).registeredCount === 'number'
      ? (e as any).capacity - (e as any).registeredCount
      : undefined),
    imageUrl: (e as any).imageUrl || (e as any).image_url || (e as any).bannerUrl || (e as any).thumbnailUrl,
    format: format,
    participants: (e as any).participants || undefined,
  };
}

export async function getEvents(params: EventsQuery = {}): Promise<EventsResponse> {
  try {
    console.log("getEvents - Request params:", params);
    const res = await httpClient.get<EventDto[] | { data: EventDto[]; total?: number }>("/events", { params });
    console.log("getEvents - Raw response:", res.data);
    let data: EventDto[] = [];
    let total: number | undefined;
    
    // Handle different response formats
    if (Array.isArray(res.data)) {
      data = res.data;
    } else if (res.data && typeof res.data === 'object' && 'data' in res.data) {
      const responseData = res.data as any;
      const inner = responseData.data;
      if (Array.isArray(inner)) {
        data = inner;
      } else if (inner && typeof inner === 'object' && Array.isArray(inner.data)) {
        data = inner.data;
      }
      // Extract total if available
      if (typeof responseData.total === 'number') {
        total = responseData.total;
      }
    } else if (res.data && typeof res.data === 'object' && Array.isArray((res.data as any).events)) {
      data = (res.data as any).events;
      if (typeof (res.data as any).total === 'number') {
        total = (res.data as any).total;
      }
    }
    
    // Safely map events, filter out any invalid entries
    try {
      const mappedEvents = (data as EventDto[]).map(mapToEventCard);
      return {
        data: mappedEvents,
        total,
        limit: params.limit,
        offset: params.offset,
      };
    } catch (mapError) {
      console.warn('Error mapping events (returning empty array):', mapError);
      return {
        data: [],
        total: 0,
        limit: params.limit,
        offset: params.offset,
      };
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
      return {
        data: [],
        total: 0,
        limit: params.limit,
        offset: params.offset,
      };
    }
    
    // Only throw for server errors (500, 502, 503, etc.)
    console.error('Events API server error:', err);
    throw err;
  }
}

// Get event by ID
export async function getEventById(id: string): Promise<EventCard> {
  try {
    const res = await httpClient.get<any>(`/events/${id}`);
    // Support different response formats:
    // 1. { code, status, message, data: {...} }
    // 2. { data: {...} }
    // 3. Direct object
    let payload = res.data;
    if (payload && typeof payload === 'object') {
      // Check for wrapped response with code/status/message
      if ('code' in payload && 'data' in payload && typeof payload.data === 'object') {
        payload = payload.data;
      }
      // Check for nested data structure
      else if ((payload as any).data && typeof (payload as any).data === 'object') {
        payload = (payload as any).data;
      }
      // If it's an array, take the first item (shouldn't happen for single event, but handle it)
      if (Array.isArray(payload)) {
        payload = payload[0];
      }
    }
    const eventData = (payload as any)?.data || payload;
    return mapToEventCard(eventData as EventDto);
  } catch (err: any) {
    throw err;
  }
}

// Create event
export type CreateEventDto = {
  title: string;
  description?: string;
  type: "coach" | "webinar" | "group_coaching";
  hostId?: string;
  hostName: string;
  hostRole: "learner" | "instructor" | "company_admin";
  meetingPlatform?: "zoom" | "microsoft_teams" | "custom";
  meetingLink?: string;
  imageUrl?: string;
  startTime: string; // ISO 8601 datetime
  endTime: string; // ISO 8601 datetime
  capacity?: number;
  priceCents?: number;
  currency?: string;
  registrationRequired?: boolean;
  visibility?: "public" | "private";
  status?: "published" | "scheduled" | "completed" | "cancelled";
  format?: "online" | "in_person" | "hybrid";
  organizationId?: string;
  accessType?: "free" | "paid"; // Access type: free or paid event
};

export async function createEvent(data: CreateEventDto, imageFile?: File): Promise<EventCard> {
  let res;
  
  // If image file is provided, send as multipart/form-data
  if (imageFile) {
    const formData = new FormData();
    
    // Append all event data fields
    formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    formData.append('type', data.type);
    if (data.hostId) formData.append('hostId', data.hostId);
    formData.append('hostName', data.hostName);
    formData.append('hostRole', data.hostRole);
    if (data.meetingPlatform) formData.append('meetingPlatform', data.meetingPlatform);
    if (data.meetingLink) formData.append('meetingLink', data.meetingLink);
    formData.append('startTime', data.startTime);
    formData.append('endTime', data.endTime);
    if (data.capacity) formData.append('capacity', data.capacity.toString());
    if (data.priceCents) formData.append('priceCents', data.priceCents.toString());
    if (data.currency) formData.append('currency', data.currency);
    if (data.registrationRequired !== undefined) formData.append('registrationRequired', data.registrationRequired.toString());
    if (data.visibility) formData.append('visibility', data.visibility);
    if (data.status) formData.append('status', data.status);
    if (data.format) formData.append('format', data.format);
    if (data.organizationId) formData.append('organizationId', data.organizationId);
    if (data.accessType) formData.append('accessType', data.accessType);
    
    // Append image file
    formData.append('image', imageFile);
    
    res = await httpClient.post<EventDto | { data: EventDto }>("/events", formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  } else {
    // Send as JSON if no image
    res = await httpClient.post<EventDto | { data: EventDto }>("/events", data);
  }
  
  // Handle both direct EventDto and wrapped { data: EventDto } responses
  const eventData = (res.data as any)?.data || res.data;
  
  // Debug logging
  console.log("Create event response:", res.data);
  console.log("Extracted event data:", eventData);
  
  const mapped = mapToEventCard(eventData as EventDto);
  console.log("Mapped event card:", mapped);
  
  return mapped;
}

// Update event
export type UpdateEventDto = Partial<CreateEventDto>;

export async function updateEvent(id: string, data: UpdateEventDto, imageFile?: File): Promise<EventCard> {
  let res;
  
  // If image file is provided, send as multipart/form-data
  if (imageFile) {
    const formData = new FormData();
    
    // Append all event data fields that are provided
    if (data.title) formData.append('title', data.title);
    if (data.description) formData.append('description', data.description);
    if (data.type) formData.append('type', data.type);
    if (data.hostId) formData.append('hostId', data.hostId);
    if (data.hostName) formData.append('hostName', data.hostName);
    if (data.hostRole) formData.append('hostRole', data.hostRole);
    if (data.meetingPlatform) formData.append('meetingPlatform', data.meetingPlatform);
    if (data.meetingLink) formData.append('meetingLink', data.meetingLink);
    if (data.startTime) formData.append('startTime', data.startTime);
    if (data.endTime) formData.append('endTime', data.endTime);
    if (data.capacity !== undefined) formData.append('capacity', data.capacity.toString());
    if (data.priceCents !== undefined) formData.append('priceCents', data.priceCents.toString());
    if (data.currency) formData.append('currency', data.currency);
    if (data.registrationRequired !== undefined) formData.append('registrationRequired', data.registrationRequired.toString());
    if (data.visibility) formData.append('visibility', data.visibility);
    if (data.status) formData.append('status', data.status);
    if (data.format) formData.append('format', data.format);
    if (data.organizationId) formData.append('organizationId', data.organizationId);
    if (data.accessType) formData.append('accessType', data.accessType);
    
    // Append image file
    formData.append('image', imageFile);
    
    res = await httpClient.patch<any>(`/events/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  } else {
    // Send as JSON if no image
    res = await httpClient.patch<any>(`/events/${id}`, data);
  }
  
  // Handle different response formats:
  // 1. { code, status, message, data: {...} }
  // 2. { data: {...} }
  // 3. Direct object
  let payload = res.data;
  if (payload && typeof payload === 'object') {
    // Check for wrapped response with code/status/message
    if ('code' in payload && 'data' in payload && typeof payload.data === 'object') {
      payload = payload.data;
    }
    // Check for nested data structure
    else if ((payload as any).data && typeof (payload as any).data === 'object') {
      payload = (payload as any).data;
    }
  }
  
  const eventData = (payload as any)?.data || payload;
  return mapToEventCard(eventData as EventDto);
}

// Delete event
export async function deleteEvent(id: string): Promise<void> {
  await httpClient.delete(`/events/${id}`);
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


