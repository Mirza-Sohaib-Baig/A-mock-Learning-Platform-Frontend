"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useEvents } from "@/hooks/use-events";
import { type EventCard as EventCardType, createStripeCheckoutSession } from "@/services/events-api";
import { Calendar, Clock4, User2, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { BookingPreviewModal } from "./_components/booking-preview-modal";

type EventTypeFilter = "all" | "coach" | "webinar" | "group coaching";
type CoachFilter = "all" | "learner" | "instructor" | "company admin";

export default function EventsPage() {
  const [activeTab, setActiveTab] = useState("Upcoming");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<EventTypeFilter>("all");
  const [coachFilter, setCoachFilter] = useState<CoachFilter>("all");

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Events & Sessions</HeaderTitle>
      </Header>

      <div className="grid grid-cols-6 px-8 gap-4 min-h-[calc(100vh-3.4rem)]">
        <div className={cn("lg:col-span-4 col-span-6 pt-5 pb-3")}> 
          <Tabs defaultValue="Upcoming" onValueChange={setActiveTab}>
            <TabsList className="w-full h-11 rounded-sm justify-start">
              <TabsTrigger
                value="Upcoming"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Upcoming
              </TabsTrigger>
              <TabsTrigger
                value="Completed"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Completed
              </TabsTrigger>
            </TabsList>
            {activeTab !== "Completed" && (
              <>
                {/* Search + Filters */}
                <div className="mt-4 mb-4 flex flex-col md:flex-row md:items-center md:gap-3 justify-between">
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Events & Sessions"
                    className="md:w-72"
                  />
                  <div className="mt-3 md:mt-0 md:ml-6 flex gap-2 md:justify-end">
                    <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as EventTypeFilter)}>
                      <SelectTrigger className="h-10 w-36 text-sm">
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="coach">Coach</SelectItem>
                        <SelectItem value="webinar">Webinar</SelectItem>
                        <SelectItem value="group coaching">Group Coaching</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={coachFilter} onValueChange={(v) => setCoachFilter(v as CoachFilter)}>
                      <SelectTrigger className="h-10 w-36 text-sm">
                        <SelectValue placeholder="Coach" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Coaches</SelectItem>
                        <SelectItem value="learner">Learner</SelectItem>
                        <SelectItem value="instructor">Instructor</SelectItem>
                        <SelectItem value="company admin">Company Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <h3 className="text-base font-semibold mb-2">Upcoming Events & Sessions</h3>
              </>
            )}
            <TabsContent value="Upcoming">
              <UpcomingEvents search={search} typeFilter={typeFilter} coachFilter={coachFilter} />
            </TabsContent>
            <TabsContent value="Completed">
              <CompletedEvents search={search} typeFilter={typeFilter} coachFilter={coachFilter} />
            </TabsContent>
          </Tabs>
        </div>
        <div
          className={cn("lg:col-span-2 col-span-6 lg:border-l border-input lg:px-4 pt-5")}
        >
          {/* Intentionally left blank */}
        </div>
      </div>
    </React.Fragment>
  );
}

function UpcomingEvents({ search, typeFilter, coachFilter }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter }) {
  const mappedType = typeFilter === "group coaching" ? "group_coaching" : (typeFilter === "all" ? undefined : typeFilter);
  const mappedCoach = coachFilter === "company admin" ? "company admin" : (coachFilter === "all" ? undefined : coachFilter);
  const { data, isLoading, error, refetch } = useEvents({ upcoming: true, type: mappedType as any, coach: mappedCoach as any, search: search || undefined });
  const events = useFilteredEvents(data || [], { search, typeFilter, coachFilter, mode: 'upcoming' });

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

  return <EventList events={events} ctaLabel="Book Now" isCompleted={false} />;
}

function CompletedEvents({ search, typeFilter, coachFilter }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter }) {
  // Completed tab only shows attended events - no search/filter needed
  const { data, isLoading, error, refetch } = useEvents({ upcoming: false, userStatus: 'attended' } as any);
  const events = useFilteredEvents(data || [], { search: "", typeFilter: "all", coachFilter: "all", mode: 'completed' });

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
  const [selectedEvent, setSelectedEvent] = useState<EventCardType | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleBookNow = (event: EventCardType) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedEvent) return;
    
    // TODO: Uncomment when backend checkout endpoint is ready
    // try {
    //   setIsModalOpen(false);
    //   const checkoutUrl = await createStripeCheckoutSession(selectedEvent.id);
    //   // Redirect to Stripe Checkout
    //   window.location.href = checkoutUrl;
    // } catch (error) {
    //   console.error("Failed to create Stripe checkout session:", error);
    //   alert("Failed to initiate payment. Please try again.");
    //   setIsModalOpen(false);
    //   setSelectedEvent(null);
    // }
    
    // Temporary: Show coming soon message
    setIsModalOpen(false);
    setSelectedEvent(null);
  };

  const handleClose = () => {
    setIsModalOpen(false);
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
      />
    </>
  );
}

function EventCard({ event, ctaLabel, isCompleted, onBookNow }: { event: EventCardType; ctaLabel: string; isCompleted: boolean; onBookNow?: (event: EventCardType) => void }) {
  const router = useRouter();
  const { date, time } = useMemo(() => {
    try {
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
  const minutesRemaining = useMemo(() => {
    try {
      if (!event.startTime || !event.endTime) return undefined;
      const start = new Date(event.startTime).getTime();
      const end = new Date(event.endTime).getTime();
      const diffMin = Math.max(0, Math.round((end - start) / 60000));
      return diffMin;
    } catch {
      return undefined;
    }
  }, [event.startTime, event.endTime]);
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
                {typeof minutesRemaining === 'number' && (
                  <div className="text-xs md:text-sm text-gray-400">{minutesRemaining} minutes remaining</div>
                )}
                {event.registrationRequired && (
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
  { search, typeFilter, coachFilter, mode }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter; mode: 'upcoming' | 'completed' }
) {
  return useMemo(() => {
    let items = list;
    const now = Date.now();
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter((e) =>
        e.title.toLowerCase().includes(q) ||
        (e.description || "").toLowerCase().includes(q) ||
        (e.instructor || "").toLowerCase().includes(q)
      );
    }
    if (typeFilter !== "all") {
      const t = typeFilter.toLowerCase().replace(/_/g, " ");
      items = items.filter((e) => {
        const et = (e.type || "").toLowerCase().replace(/_/g, " ");
        return et === t || (e.title + " " + (e.description || "")).toLowerCase().includes(t);
      });
    }
    if (coachFilter !== "all") {
      const c = coachFilter.toLowerCase().replace(/\s+/g, "");
      items = items.filter((e) => (e.hostRole || "").toLowerCase().replace(/_/g, "").includes(c));
    }

    // Split upcoming vs completed and sort
    items = items.filter((e) => {
      const startMs = Date.parse(e.startTime);
      if (Number.isNaN(startMs)) return false;
      
      if (mode === 'upcoming') {
        return startMs >= now;
      }
      
      // Completed tab: ONLY show events where user has registrationStatus === 'attended'
      const registrationStatus = e.registrationStatus ? String(e.registrationStatus).toLowerCase() : undefined;
      return registrationStatus === 'attended';
    });

    items = items.sort((a, b) => {
      const aStart = Date.parse(a.startTime);
      const bStart = Date.parse(b.startTime);
      if (mode === 'upcoming') {
        return aStart - bStart; // soonest first
      }
      return bStart - aStart; // most recent past first
    });
    return items;
  }, [list, search, typeFilter, coachFilter, mode]);
}


