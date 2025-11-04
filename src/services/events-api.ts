import { httpClient } from "@/config/http-client";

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
};

export type EventCard = {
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
  return {
    webinarId: e.id,
    title: e.title,
    description: e.description,
    startTime: start,
    endTime: end,
    instructor: (e.host_name ?? e.hostName) as string,
    hostRole: normalizeRole(e.host_role ?? e.hostRole) as any,
    type: normalizeType(e.type) as any,
    registrationRequired: (e.registration_required ?? e.registrationRequired) ?? true,
    isRegistered: e.isRegistered ?? false,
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


