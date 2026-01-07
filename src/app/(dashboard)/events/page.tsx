"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useEvents } from "@/hooks/use-events";
import { registerUserForEvent, type EventCard as EventCardType } from "@/services/events-api";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useState, useRef } from "react";
import { BookingPreviewModal } from "./_components/booking-preview-modal";
import ScheduledConfirmationModal from "@/app/(dashboard)/events/_components/scheduled-confirmation-modal";
import { useEvent } from "@/hooks/use-events";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Filter } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

type EventTypeFilter = "all" | "coach" | "webinar" | "group coaching";
type CoachFilter = "all" | "learner" | "instructor" | "company admin";
type AccessTypeFilter = "all" | "free" | "paid";

export default function EventsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<EventTypeFilter>("all");
  const [coachFilter, setCoachFilter] = useState<CoachFilter>("all");
  
  // Initialize access type filter from query params on mount
  const accessTypeFromQuery = searchParams.get("accessType") as AccessTypeFilter | null;
  const initialAccessType = (accessTypeFromQuery && ["all", "free", "paid"].includes(accessTypeFromQuery)) 
    ? accessTypeFromQuery 
    : "all";
  const [accessTypeFilter, setAccessTypeFilter] = useState<AccessTypeFilter>(initialAccessType);
  const [isFilterPaneOpen, setIsFilterPaneOpen] = useState(false);
  const isUpdatingFromUser = useRef(false);

  // Update query params when access type filter changes (only when user changes it)
  const updateAccessTypeFilter = (value: AccessTypeFilter) => {
    isUpdatingFromUser.current = true;
    setAccessTypeFilter(value);
    
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete("accessType");
    } else {
      params.set("accessType", value);
    }
    const query = params.toString();
    router.replace(`/events${query ? `?${query}` : ""}`, { scroll: false });
  };

  // Sync with URL params when they change externally (e.g., browser back/forward)
  useEffect(() => {
    if (isUpdatingFromUser.current) {
      isUpdatingFromUser.current = false;
      return;
    }
    
    const accessTypeFromQuery = searchParams.get("accessType") as AccessTypeFilter | null;
    const newAccessType = (accessTypeFromQuery && ["all", "free", "paid"].includes(accessTypeFromQuery)) 
      ? accessTypeFromQuery 
      : "all";
    
    setAccessTypeFilter((current) => {
      if (current !== newAccessType) {
        return newAccessType;
      }
      return current;
    });
  }, [searchParams]);

  useEffect(() => {
    if (activeTab !== "Upcoming") {
      setSearch("");
      setTypeFilter("all");
      setCoachFilter("all");
      setAccessTypeFilter("all");
    }
  }, [activeTab]);

  const eventIdFromQuery = searchParams.get("eventId") ?? "";
  const paymentStatus = searchParams.get("payment");
  const shouldShowSuccessModal = paymentStatus === "success" && !!eventIdFromQuery;
  const { data: scheduledEvent } = useEvent(shouldShowSuccessModal ? eventIdFromQuery : "");
  const [showScheduledModal, setShowScheduledModal] = useState(false);
  const [registrationCompleted, setRegistrationCompleted] = useState(false);

  useEffect(() => {
    if (!shouldShowSuccessModal || !eventIdFromQuery || registrationCompleted) {
      return;
    }

    let cancelled = false;

    const finalizeRegistration = async () => {
      try {
        await registerUserForEvent(eventIdFromQuery);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["events"] }),
          queryClient.invalidateQueries({ queryKey: ["event", eventIdFromQuery] }),
        ]);
      } catch (error) {
        console.error("Failed to finalize event registration after checkout", error);
      } finally {
        if (!cancelled) {
          setRegistrationCompleted(true);
        }
      }
    };

    void finalizeRegistration();

    return () => {
      cancelled = true;
    };
  }, [shouldShowSuccessModal, eventIdFromQuery, queryClient, registrationCompleted]);

  useEffect(() => {
    if (shouldShowSuccessModal && registrationCompleted && scheduledEvent) {
      setShowScheduledModal(true);
    }
  }, [shouldShowSuccessModal, registrationCompleted, scheduledEvent]);

  const handleCloseScheduledModal = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("payment");
    params.delete("eventId");
    const query = params.toString();
    router.replace(`/events${query ? `?${query}` : ""}`, { scroll: false });
    setShowScheduledModal(false);
    setRegistrationCompleted(false);
  };

  const modalEvent = scheduledEvent ?? null;

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Events & Sessions</HeaderTitle>
      </Header>

      <div className="grid grid-cols-6 px-8 gap-4 min-h-[calc(100vh-3.4rem)]">
        <div className={cn("lg:col-span-4 col-span-6 pt-5 pb-3")}> 
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full h-11 rounded-sm justify-start">
              <TabsTrigger
                value="Upcoming"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Upcoming
              </TabsTrigger>
              <TabsTrigger
                value="Registered"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Registered
              </TabsTrigger>
              <TabsTrigger
                value="Completed"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Completed
              </TabsTrigger>
            </TabsList>
            {activeTab === "Upcoming" && (
              <>
                {/* Search + Filter Button */}
                <div className="mt-4 mb-4 flex flex-col md:flex-row md:items-center md:gap-3 justify-between">
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Events & Sessions"
                    className="md:w-72"
                  />
                  <div className="mt-3 md:mt-0 md:ml-6 flex gap-2 md:justify-end">
                    <Button
                      variant="outline"
                      size="default"
                      onClick={() => setIsFilterPaneOpen(true)}
                      className="h-10 gap-2"
                    >
                      <Filter className="h-4 w-4" />
                      Filters
                    </Button>
                  </div>
                </div>
                <h3 className="text-base font-semibold mb-2">Upcoming Events & Sessions</h3>
              </>
            )}
            <TabsContent value="Upcoming">
              <UpcomingEvents search={search} typeFilter={typeFilter} coachFilter={coachFilter} accessTypeFilter={accessTypeFilter} />
            </TabsContent>
            <TabsContent value="Registered">
              <RegisteredEvents search={search} typeFilter={typeFilter} coachFilter={coachFilter} accessTypeFilter={accessTypeFilter} />
            </TabsContent>
            <TabsContent value="Completed">
              <CompletedEvents search={search} typeFilter={typeFilter} coachFilter={coachFilter} accessTypeFilter={accessTypeFilter} />
            </TabsContent>
          </Tabs>
        </div>
        <div
          className={cn("lg:col-span-2 col-span-6 lg:border-l border-input lg:px-4 pt-5")}
        >
          {/* Intentionally left blank */}
        </div>
      </div>

      {/* Filter Pane */}
      <Sheet open={isFilterPaneOpen} onOpenChange={setIsFilterPaneOpen}>
        <SheetContent side="right" className="w-[400px] sm:max-w-[400px] flex flex-col p-0">
          <SheetHeader className="px-6 pt-6 pb-4 border-b">
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>
              Filter events by type and access type
            </SheetDescription>
          </SheetHeader>
          
          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-6">
              {/* Type Filter */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Type</Label>
                <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as EventTypeFilter)}>
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue placeholder="Select Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="coach">Coach</SelectItem>
                    <SelectItem value="webinar">Webinar</SelectItem>
                    <SelectItem value="group coaching">Group Coaching</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Access Type Filter */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Access Type</Label>
                <Select value={accessTypeFilter} onValueChange={(v) => updateAccessTypeFilter(v as AccessTypeFilter)}>
                  <SelectTrigger className="h-10 w-full">
                    <SelectValue placeholder="Select Access Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Clear Filters Button - Fixed at Bottom */}
          <div className="px-6 py-4 border-t bg-background">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setTypeFilter("all");
                  updateAccessTypeFilter("all");
                }}
              >
                Clear Filters
              </Button>
          </div>
        </SheetContent>
      </Sheet>

      <ScheduledConfirmationModal
        event={modalEvent}
        open={showScheduledModal && !!modalEvent}
        onClose={handleCloseScheduledModal}
      />
    </React.Fragment>
  );
}

function UpcomingEvents({ search, typeFilter, coachFilter, accessTypeFilter }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter; accessTypeFilter: AccessTypeFilter }) {
  const mappedType = typeFilter === "group coaching" ? "group_coaching" : (typeFilter === "all" ? undefined : typeFilter);
  const mappedCoach = coachFilter === "company admin" ? "company admin" : (coachFilter === "all" ? undefined : coachFilter);
  const mappedAccessType = accessTypeFilter === "all" ? undefined : (accessTypeFilter as "free" | "paid");
  const { data: eventsResponse, isLoading, error, refetch } = useEvents({ 
    upcoming: true, 
    type: mappedType as any, 
    coach: mappedCoach as any, 
    search: search || undefined,
    accessType: mappedAccessType
  });
  
  // Safely extract events array from response
  let eventsList: EventCardType[] = [];
  if (eventsResponse) {
    if (Array.isArray(eventsResponse)) {
      eventsList = eventsResponse;
    } else if (eventsResponse && typeof eventsResponse === 'object' && 'data' in eventsResponse) {
      eventsList = Array.isArray(eventsResponse.data) ? eventsResponse.data : [];
    }
  }
  
  const events = useFilteredEvents(eventsList, { search, coachFilter, mode: 'upcoming' });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500 mb-4">Failed to load events</p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
        <p className="text-sm text-gray-500 text-center max-w-sm">Try adjusting your filters or check back later.</p>
      </div>
    );
  }

  return <EventList events={events} ctaLabel="Register Now" isCompleted={false} />;
}

function RegisteredEvents({ search, typeFilter, coachFilter, accessTypeFilter }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter; accessTypeFilter: AccessTypeFilter }) {
  const mappedType = typeFilter === "group coaching" ? "group_coaching" : (typeFilter === "all" ? undefined : typeFilter);
  const mappedCoach = coachFilter === "company admin" ? "company admin" : (coachFilter === "all" ? undefined : coachFilter);
  const mappedAccessType = accessTypeFilter === "all" ? undefined : (accessTypeFilter as "free" | "paid");
  const { data: eventsResponse, isLoading, error, refetch } = useEvents({ 
    userStatus: 'registered', 
    type: mappedType as any, 
    coach: mappedCoach as any, 
    search: search || undefined,
    accessType: mappedAccessType
  } as any);
  
  // Safely extract events array from response
  let eventsList: EventCardType[] = [];
  if (eventsResponse) {
    if (Array.isArray(eventsResponse)) {
      eventsList = eventsResponse;
    } else if (eventsResponse && typeof eventsResponse === 'object' && 'data' in eventsResponse) {
      eventsList = Array.isArray(eventsResponse.data) ? eventsResponse.data : [];
    }
  }
  
  const events = useFilteredEvents(eventsList, { search, coachFilter, mode: 'registered' });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500 mb-4">Failed to load registered events</p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-2">No registered events</h3>
        <p className="text-sm text-gray-500 text-center max-w-sm">You have not registered for any upcoming events yet.</p>
      </div>
    );
  }

  return <EventList events={events} ctaLabel="Register Now" isCompleted={false} />;
}

function CompletedEvents({ search, typeFilter, coachFilter, accessTypeFilter }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter; accessTypeFilter: AccessTypeFilter }) {
  // Completed tab only shows attended events - no search/filter needed
  const { data: eventsResponse, isLoading, error, refetch } = useEvents({ upcoming: false, userStatus: 'attended' } as any);
  
  // Safely extract events array from response
  let eventsList: EventCardType[] = [];
  if (eventsResponse) {
    if (Array.isArray(eventsResponse)) {
      eventsList = eventsResponse;
    } else if (eventsResponse && typeof eventsResponse === 'object' && 'data' in eventsResponse) {
      eventsList = Array.isArray(eventsResponse.data) ? eventsResponse.data : [];
    }
  }
  
  const events = useFilteredEvents(eventsList, { search: "", coachFilter: "all", mode: 'completed' });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500 mb-4">Failed to load completed sessions</p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="space-y-2 flex-1">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 bg-white rounded-lg border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-2">No completed events</h3>
        <p className="text-sm text-gray-500 text-center max-w-sm">You haven't completed any events yet.</p>
      </div>
    );
  }

  return <EventList events={events} ctaLabel="View Details" isCompleted={true} />;
}

function EventList({ events, ctaLabel, isCompleted }: { events: EventCardType[]; ctaLabel: string; isCompleted: boolean }) {
  const queryClient = useQueryClient();
  const [selectedEvent, setSelectedEvent] = useState<EventCardType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);

  const fallbackPriceId = process.env.NEXT_PUBLIC_STRIPE_FALLBACK_PRICE_ID ?? "price_1SQssLLv5NejGO8GwjMIrVyv";

  const handleBookNow = (event: EventCardType) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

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
      toast.success("Successfully registered for the event!", {
        description: "You have been registered for this event.",
        duration: 4000,
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      toast.error("Registration failed", {
        description: error?.message || "Failed to register for event. Please try again.",
        duration: 5000,
      });
      setIsProcessingCheckout(false);
    }

    /* STRIPE CHECKOUT CODE - TEMPORARILY COMMENTED OUT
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
    */
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setIsProcessingCheckout(false);
    setSelectedEvent(null);
  };

  return (
    <>
      <div className="space-y-4">
        {events.map((event) => (
          <EventCard key={event.id} event={event} ctaLabel={ctaLabel} isCompleted={isCompleted} onBookNow={handleBookNow} />)
        )}
      </div>
      <BookingPreviewModal
        event={selectedEvent}
        open={isModalOpen}
        onClose={handleClose}
        onConfirm={handleConfirm}
        isSubmitting={isProcessingCheckout}
      />
    </>
  );
}

// Helper function to format time remaining
function formatTimeRemaining(totalMinutes: number, isUntilStart: boolean): string {
  if (totalMinutes === 0) {
    return isUntilStart ? "Starting soon" : "Ending soon";
  }
  
  if (totalMinutes >= 60) {
    // Show in hours (and minutes if there's a remainder)
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    
    if (minutes === 0) {
      const hourText = `${hours} hour${hours !== 1 ? 's' : ''}`;
      return isUntilStart ? `${hourText} until start` : `${hourText} remaining`;
    } else {
      const hourText = `${hours} hour${hours !== 1 ? 's' : ''}`;
      const minuteText = `${minutes} minute${minutes !== 1 ? 's' : ''}`;
      return isUntilStart ? `${hourText} ${minuteText} until start` : `${hourText} ${minuteText} remaining`;
    }
  } else {
    // Show in minutes
    const minuteText = `${totalMinutes} minute${totalMinutes !== 1 ? 's' : ''}`;
    return isUntilStart ? `${minuteText} until start` : `${minuteText} remaining`;
  }
}

function EventCard({ event, ctaLabel, isCompleted, onBookNow }: { event: EventCardType; ctaLabel: string; isCompleted: boolean; onBookNow?: (event: EventCardType) => void }) {
  const router = useRouter();
  const [currentTime, setCurrentTime] = useState(Date.now());
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canRegister = hasWhoamiPermission(whoamiUser, "Events", "Event", "Register", selectedRoleId);
  
  const { date, time } = useMemo(() => {
    try {
      // Backend sends dates in user's profile timezone (e.g., "2025-11-01T03:05:25+09:00")
      // Extract date/time directly from the ISO string to avoid browser timezone conversion
      const isoMatch = event.startTime.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
      if (isoMatch) {
        const [, year, month, day, hour, minute] = isoMatch;
        const monthIndex = parseInt(month) - 1;
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const hour12 = parseInt(hour) % 12 || 12;
        const ampm = parseInt(hour) >= 12 ? "PM" : "AM";
        
        return {
          date: `${monthNames[monthIndex]} ${parseInt(day)}, ${year}`,
          time: `${hour12}:${minute} ${ampm}`,
        };
      }
      
      // Fallback: use Date parsing (will convert to browser timezone)
      const d = new Date(event.startTime);
      return {
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
      };
    } catch {
      return { date: event.startTime, time: "" };
    }
  }, [event.startTime]);

  const typeLabel = useMemo(() => {
    const raw = (event.type || "").toLowerCase().replace(/_/g, " ");
    if (raw === "coach") return "Coach";
    if (raw === "webinar") return "Webinar";
    if (raw === "group coaching") return "Group Coaching";
    return "Session";
  }, [event.type]);

  const host = event.instructor || "—";
  
  // Calculate dynamic time remaining
  const timeRemainingInfo = useMemo(() => {
    try {
      if (!event.startTime || !event.endTime) return null;
      
      const now = currentTime;
      const start = new Date(event.startTime).getTime();
      const end = new Date(event.endTime).getTime();
      
      // Event hasn't started yet
      if (now < start) {
        const minutesUntilStart = Math.max(0, Math.round((start - now) / 60000));
        return {
          minutes: minutesUntilStart,
          message: formatTimeRemaining(minutesUntilStart, true),
        };
      }
      
      // Event is in progress
      if (now >= start && now < end) {
        const minutesUntilEnd = Math.max(0, Math.round((end - now) / 60000));
        return {
          minutes: minutesUntilEnd,
          message: formatTimeRemaining(minutesUntilEnd, false),
        };
      }
      
      // Event has ended
      return null;
    } catch {
      return null;
    }
  }, [event.startTime, event.endTime, currentTime]);
  
  // Update current time every 30 seconds for real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 30000); // Update every 30 seconds
    
    return () => clearInterval(interval);
  }, []);
  
  const price = (event as any)?.price != null ? `$${(event as any).price}` : "—";

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200 p-0 overflow-hidden">
      <div className="px-4 py-2 bg-gradient-to-t from-[#A259FF]/20 to-[#46C6F9]/20 text-sm font-medium flex items-center justify-between">
        <span className="px-2 py-1 text-[#333333] text-base font-bold">{typeLabel}</span>
        {!isCompleted ? (
          <button
            className="text-sm font-medium text-[#333333] hover:opacity-80 cursor-pointer"
            onClick={() => router.push(`/events/${event.id}`)}
          >
            View Details
          </button>
        ) : (
          <div className="text-sm font-medium invisible">View Details</div>
        )}
      </div>
      <div className="p-6">
        <div className="flex items-start w-full gap-0">
          <div className="pr-6 md:w-[60%] shrink-0">
            <h3 className="text-xl font-bold text-[#333333] mb-1">{event.title}</h3>
            <p className="text-[13px] text-[#989898] mb-2">With {host}</p>
            <p className="text-sm text-gray-500 line-clamp-2">{event.description}</p>
            {isCompleted ? (
              <Button size="default" className="mt-6 w-36 text-white border-0 transition-colors bg-gradient-to-t from-[#A259FF] to-[#46C6F9] hover:from-[#9147FF] hover:to-[#3BB5E8]">Rate Session</Button>
            ) : (
              <div className="mt-6 font-semibold text-xl text-transparent bg-clip-text bg-gradient-to-t from-[#A259FF] to-[#46C6F9]">{price}</div>
            )}
          </div>
          {!isCompleted && (
            <>
              <div className="w-px border-l border-dashed border-gray-300 self-stretch hidden md:block" />
              <div className="flex flex-col items-center text-center gap-3 md:w-[40%] shrink-0">
                <div className="grid grid-cols-1 gap-1 text-gray-800 w-full">
                  <div className="flex items-center justify-center text-lg font-semibold">{date}</div>
                  <div className="flex items-center justify-center text-2xl font-bold">{time}</div>
                </div>
                {timeRemainingInfo && (
                  <div className="text-xs md:text-sm text-gray-400">{timeRemainingInfo.message}</div>
                )}
                {event.registrationRequired && canRegister && (
                  <Button 
                    size="default" 
                    className="mt-2 w-36 justify-center text-white border-0 transition-colors bg-gradient-to-t from-[#A259FF] to-[#46C6F9] hover:from-[#9147FF] hover:to-[#3BB5E8] disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={event.isRegistered}
                    onClick={() => !event.isRegistered && onBookNow && onBookNow(event)}
                  >
                    {event.isRegistered ? "Registered" : ctaLabel}
                  </Button>
                )}
              </div>
            </>
          )}
          {isCompleted && (
            <>
              <div className="w-px border-l border-dashed border-gray-300 self-stretch hidden md:block" />
              <div className="hidden md:block md:w-[40%] shrink-0" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function useFilteredEvents(
  list: EventCardType[],
  { search, coachFilter, mode }: { search: string; coachFilter: CoachFilter; mode: 'upcoming' | 'registered' | 'completed' }
) {
  return useMemo(() => {
    // Ensure list is always an array
    if (!Array.isArray(list)) {
      return [];
    }
    let items: EventCardType[] = Array.isArray(list) ? [...list] : [];
    const now = Date.now();
    
    // Client-side search filtering (if backend doesn't handle it)
    if (search.trim()) {
      const q = search.toLowerCase();
      items = Array.isArray(items) ? items.filter((e) =>
        e.title.toLowerCase().includes(q) ||
        (e.description || "").toLowerCase().includes(q) ||
        (e.instructor || "").toLowerCase().includes(q)
      ) : [];
    }
    // Note: type and accessType filtering are done on the backend via API call, not here
    if (coachFilter !== "all") {
      const c = coachFilter.toLowerCase().replace(/\s+/g, "");
      items = Array.isArray(items) ? items.filter((e) => (e.hostRole || "").toLowerCase().replace(/_/g, "").includes(c)) : [];
    }

    // Split upcoming vs completed and sort
    items = Array.isArray(items) ? items.filter((e) => {
      const startMs = Date.parse(e.startTime);
      if (Number.isNaN(startMs)) return false;

      const registrationStatus = e.registrationStatus ? String(e.registrationStatus).toLowerCase() : undefined;
      const registeredStates = new Set(['registered', 'waitlisted']);
      const userIsRegistered = e.isRegistered || (registrationStatus ? registeredStates.has(registrationStatus) : false);

      if (mode === 'upcoming') {
        return startMs >= now && !userIsRegistered;
      }

      if (mode === 'registered') {
        return userIsRegistered && startMs >= now;
      }

      // Completed tab: ONLY show events where user has registrationStatus === 'attended'
      return registrationStatus === 'attended';
    }) : [];

    items = Array.isArray(items) ? items.sort((a, b) => {
      const aStart = Date.parse(a.startTime);
      const bStart = Date.parse(b.startTime);
      if (mode === 'upcoming' || mode === 'registered') {
        return aStart - bStart; // soonest first
      }
      return bStart - aStart; // most recent past first
    }) : [];
    
    return Array.isArray(items) ? items : [];
  }, [list, search, coachFilter, mode]);
}


