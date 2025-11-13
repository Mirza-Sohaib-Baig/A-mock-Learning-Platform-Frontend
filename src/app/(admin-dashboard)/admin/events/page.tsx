"use client";

import { Header, HeaderTitle } from "@/components/header";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useEvents } from "@/hooks/use-events";
import { PaginationInfo } from "@/types/user";
import { useEffect, useState } from "react";
import { EventsFilters } from "./_components/events-filters";
import { EventsPagination } from "./_components/events-pagination";
import { EventsTable } from "./_components/events-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

type EventTypeFilter = "" | "coach" | "webinar" | "group coaching";
type EventStatusFilter = "" | "scheduled" | "completed";
type InstructorFilter = "" | "learner" | "instructor" | "company admin";

export default function EventsPage() {
  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);

  const [filters, setFilters] = useState<{
    search: string;
    type: EventTypeFilter;
    status: EventStatusFilter;
    instructor: InstructorFilter;
  }>({
    search: "",
    type: "",
    status: "",
    instructor: "",
  });

  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  // Map filters to API query parameters
  const mappedType = filters.type === "group coaching" ? "group_coaching" : (filters.type || undefined);
  
  // Fetch events - use upcoming=true by default (as per API requirement)
  // For "completed" status, fetch with upcoming=false, otherwise use upcoming=true
  const upcoming = filters.status === "completed" ? false : true;
  
  const { data: eventsData, isLoading, error, refetch } = useEvents({
    upcoming: upcoming,
    type: mappedType as any,
    search: debouncedValue || undefined,
  });

  // Extract events and apply client-side filtering for status and instructor
  const allEvents = eventsData || [];
  
  // Apply client-side filtering for status and instructor
  const filteredEvents = allEvents.filter((event) => {
    // Type filter
    if (filters.type) {
      const eventType = (event.type || "").toLowerCase().replace(/_/g, " ");
      const filterType = filters.type.toLowerCase().replace(/_/g, " ");
      if (eventType !== filterType) return false;
    }

    // Status filter - refine based on actual event times
    if (filters.status === "scheduled") {
      const startTime = new Date(event.startTime).getTime();
      const now = Date.now();
      if (startTime < now) return false;
    } else if (filters.status === "completed") {
      const endTime = new Date(event.endTime).getTime();
      const now = Date.now();
      if (endTime >= now) return false;
    }

    // Instructor filter - match by hostRole
    if (filters.instructor) {
      const eventRole = (event.hostRole || "").toLowerCase().replace(/_/g, " ");
      const filterRole = filters.instructor.toLowerCase().replace(/_/g, " ");
      if (eventRole !== filterRole) return false;
    }

    return true;
  });

  // Apply pagination
  const startIndex = (pagination.currentPage - 1) * pagination.entriesPerPage;
  const endIndex = startIndex + pagination.entriesPerPage;
  const paginatedEvents = filteredEvents.slice(startIndex, endIndex);

  // Update pagination when data changes
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      totalEntries: filteredEvents.length,
      totalPages: Math.ceil(filteredEvents.length / prev.entriesPerPage),
    }));
  }, [filteredEvents.length, pagination.entriesPerPage]);

  const handleSelectEvent = (eventId: string) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedEvents(paginatedEvents.map((event) => event.webinarId));
    } else {
      setSelectedEvents([]);
    }
  };

  const handleFiltersChange = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  // Instructors are now static options: Learner, Instructor, Company Admin

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500 mb-4">Failed to load events</p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  return (
    <>
      <Header>
        <HeaderTitle>Scheduled & Event</HeaderTitle>
      </Header>

      <div className="px-8 py-5 min-h-[calc(100vh-3.4rem)]">
        {/* Filters */}
        <EventsFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          instructors={[]}
        />

        {/* Table */}
        {isLoading ? (
          <div className="border border-[#E4E4E4] rounded-[10px] bg-white p-6">
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </div>
        ) : (
          <EventsTable
            events={paginatedEvents}
            selectedEvents={selectedEvents}
            onSelectEvent={handleSelectEvent}
            onSelectAll={handleSelectAll}
          />
        )}

        {/* Pagination */}
        <EventsPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}

