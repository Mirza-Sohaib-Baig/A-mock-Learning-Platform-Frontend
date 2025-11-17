import { useQuery } from "@tanstack/react-query";
import { getEvents, type EventsQuery, type EventsResponse } from "@/services/events-api";

export const eventsKeys = {
  all: ["events"] as const,
  list: (p: EventsQuery) => [...eventsKeys.all, p] as const,
};

export function useEvents(params: EventsQuery) {
  return useQuery<EventsResponse>({
    queryKey: eventsKeys.list(params),
    queryFn: () => getEvents(params),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: true,
    retry: 1, // Only retry once
    retryOnMount: false, // Don't retry on mount if it failed
  });
}


