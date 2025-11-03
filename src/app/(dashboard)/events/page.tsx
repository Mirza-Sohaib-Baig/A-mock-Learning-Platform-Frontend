"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useWebinars } from "@/hooks/use-learner-dashboard";
import { type Webinar } from "@/services/learner-dashboard-api";
import { Calendar, Clock4, User2, ChevronDown } from "lucide-react";
import React, { useMemo, useState } from "react";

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
                value="Past"
                className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none"
              >
                Past
              </TabsTrigger>
            </TabsList>
            {/* Search + Filters */}
            <div className="mt-4 mb-4 flex flex-col md:flex-row md:items-center md:gap-3 justify-between">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Events & Sessions"
                className="md:w-72"
              />
              <div className="mt-3 md:mt-0 md:ml-6 flex gap-2 md:justify-end">
                <Select value={typeFilter === "all" ? undefined : typeFilter} onValueChange={(v) => setTypeFilter(v as EventTypeFilter)}>
                  <SelectTrigger className="h-10 w-36 text-sm">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" disabled>Type</SelectItem>
                    <SelectItem value="coach">Coach</SelectItem>
                    <SelectItem value="webinar">Webinar</SelectItem>
                    <SelectItem value="group coaching">Group Coaching</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={coachFilter === "all" ? undefined : coachFilter} onValueChange={(v) => setCoachFilter(v as CoachFilter)}>
                  <SelectTrigger className="h-10 w-36 text-sm">
                    <SelectValue placeholder="Coach" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" disabled>Coach</SelectItem>
                    <SelectItem value="learner">Learner</SelectItem>
                    <SelectItem value="instructor">Instructor</SelectItem>
                    <SelectItem value="company admin">Company Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <h3 className="text-base font-semibold mb-2">Upcoming Events & Sessions</h3>
            <TabsContent value="Upcoming">
              <UpcomingEvents search={search} typeFilter={typeFilter} coachFilter={coachFilter} />
            </TabsContent>
            <TabsContent value="Past">
              <PastEvents search={search} typeFilter={typeFilter} coachFilter={coachFilter} />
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
  const { data, isLoading, error, refetch } = useWebinars({ upcoming: true });
  const events = useFilteredEvents(data || [], { search, typeFilter, coachFilter });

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
    const mockUpcoming: Webinar[] = [
      {
        webinarId: "demo-1",
        title: "Mastering Public Speaking",
        description: "Gain the confidence and skills to deliver impactful presentations.",
        startTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
        instructor: "Sarah Johnson",
        registrationRequired: true,
        isRegistered: false,
        meetingUrl: undefined as any,
      } as unknown as Webinar & { price?: number },
    ];
    (mockUpcoming[0] as any).price = 45;
    return <EventList events={mockUpcoming} ctaLabel="Book Now" />;
  }

  return <EventList events={events} ctaLabel="Book Now" />;
}

function PastEvents({ search, typeFilter, coachFilter }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter }) {
  const { data, isLoading, error, refetch } = useWebinars({ upcoming: false });
  const events = useFilteredEvents(data || [], { search, typeFilter, coachFilter });

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500 mb-4">Failed to load past sessions</p>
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
    const mockPast: Webinar[] = [
      {
        webinarId: "demo-2",
        title: "Introduction to Data Science",
        description: "Explore fundamentals of data analysis, machine learning, and modeling.",
        startTime: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000 + 90 * 60 * 1000).toISOString(),
        instructor: "Kane William",
        registrationRequired: true,
        isRegistered: true,
        meetingUrl: undefined as any,
      } as unknown as Webinar & { price?: number },
    ];
    (mockPast[0] as any).price = 25;
    return <EventList events={mockPast} ctaLabel="View Details" />;
  }

  return <EventList events={events} ctaLabel="View Details" />;
}

function EventList({ events, ctaLabel }: { events: Webinar[]; ctaLabel: string }) {
  return (
    <div className="space-y-4">
      {events.map((event) => (
        <EventCard key={event.webinarId} event={event} ctaLabel={ctaLabel} />)
      )}
    </div>
  );
}

function EventCard({ event, ctaLabel }: { event: Webinar; ctaLabel: string }) {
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
    const source = `${event.title} ${event.description || ""}`.toLowerCase();
    if (source.includes("coach")) return "Coach";
    if (source.includes("webinar")) return "Webinar";
    return "Session";
  }, [event.title, event.description]);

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
      <div className="px-4 py-2 bg-gradient-to-r from-indigo-50 to-white text-sm font-medium text-indigo-700 flex items-center justify-between">
        <span className="px-2 py-1 text-[#333333] text-base font-bold">{typeLabel}</span>
        <button className="text-sm font-medium text-[#333333] hover:opacity-80 cursor-pointer">View Details</button>
      </div>
      <div className="p-6">
        <div className="flex justify-between items-start">
          <div className="flex-1 pr-6 md:basis-3/5">
            <h3 className="text-xl font-bold text-[#333333] mb-1">{event.title}</h3>
            <p className="text-[13px] text-[#989898] mb-2">With {host}</p>
            <p className="text-sm text-gray-500 line-clamp-2">{event.description}</p>
            <div className="mt-6 font-semibold text-xl text-transparent bg-clip-text bg-gradient-to-t from-[#A259FF] to-[#46C6F9]">{price}</div>
          </div>
          <div className="w-px border-l border-dashed border-gray-300 self-stretch hidden md:block" />
          <div className="flex flex-col items-center text-center gap-3 md:basis-2/5 flex-none">
            <div className="grid grid-cols-1 gap-1 text-gray-800 w-full">
              <div className="flex items-center justify-center text-lg font-semibold">{date}</div>
              <div className="flex items-center justify-center text-2xl font-bold">{time}</div>
            </div>
            {typeof minutesRemaining === 'number' && (
              <div className="text-xs md:text-sm text-gray-400">{minutesRemaining} minutes remaining</div>
            )}
            {event.registrationRequired && (
              <Button size="default" className="mt-2 w-36 justify-center text-white border-0 transition-colors bg-gradient-to-t from-[#A259FF] to-[#46C6F9] hover:from-[#9147FF] hover:to-[#3BB5E8]">{event.isRegistered ? "View Details" : ctaLabel}</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function useFilteredEvents(
  list: Webinar[],
  { search, typeFilter, coachFilter }: { search: string; typeFilter: EventTypeFilter; coachFilter: CoachFilter }
) {
  return useMemo(() => {
    let items = list;
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter((e) =>
        e.title.toLowerCase().includes(q) ||
        (e.description || "").toLowerCase().includes(q) ||
        (e.instructor || "").toLowerCase().includes(q)
      );
    }
    if (typeFilter !== "all") {
      const t = typeFilter.toLowerCase();
      items = items.filter((e) => (e.title + " " + (e.description || "")).toLowerCase().includes(t));
    }
    if (coachFilter !== "all") {
      const c = coachFilter.toLowerCase();
      items = items.filter((e) => (e.instructor || "").toLowerCase().includes(c));
    }
    return items;
  }, [list, search, typeFilter, coachFilter]);
}


