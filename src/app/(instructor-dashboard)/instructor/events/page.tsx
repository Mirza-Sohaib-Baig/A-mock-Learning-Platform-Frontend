"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useEvents } from "@/hooks/use-events";
import { PaginationInfo } from "@/types/user";
import { useEffect, useState } from "react";
import { EventsFilters } from "@/app/(admin-dashboard)/admin/events/_components/events-filters";
import { EventsPagination } from "@/app/(admin-dashboard)/admin/events/_components/events-pagination";
import { EventsTable } from "@/app/(admin-dashboard)/admin/events/_components/events-table";
import { Skeleton } from "@/components/ui/skeleton";

type EventTypeFilter = "" | "coach" | "webinar" | "group coaching";
type EventStatusFilter = "" | "scheduled" | "completed";
type InstructorFilter = "" | "learner" | "instructor" | "company admin";

export default function InstructorEventsPage() {
  const router = useRouter();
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
  
  // Map status filter to API parameter
  const mappedStatus = filters.status || undefined;
  
  // Map instructor filter to hostRole API parameter
  // Map "company admin" to "company_admin", "instructor" stays as "instructor"
  const mappedHostRole = filters.instructor 
    ? filters.instructor === "company admin" 
      ? "company_admin" 
      : filters.instructor === "instructor"
      ? "instructor"
      : undefined
    : undefined;
  
  // Calculate pagination parameters
  const limit = pagination.entriesPerPage;
  const offset = (pagination.currentPage - 1) * pagination.entriesPerPage;
  
  const { data: eventsResponse, isLoading, error, refetch } = useEvents({
    type: mappedType as any,
    status: mappedStatus as any,
    hostRole: mappedHostRole as any,
    q: debouncedValue || undefined, // Use 'q' parameter for search
    limit,
    offset,
  });

  // Extract events from response
  const eventsData = eventsResponse?.data || [];
  const totalEvents = eventsResponse?.total;
  
  // No need for client-side filtering as API handles it
  const filteredEvents = eventsData;

  // Update pagination when data changes
  useEffect(() => {
    if (totalEvents !== undefined) {
      setPagination((prev) => ({
        ...prev,
        totalEntries: totalEvents,
        totalPages: Math.ceil(totalEvents / prev.entriesPerPage),
      }));
    } else {
      // If API doesn't return total, estimate based on current page and data length
      // If we got fewer items than the limit, we're on the last page
      const isLastPage = eventsData.length < limit;
      setPagination((prev) => ({
        ...prev,
        totalEntries: isLastPage 
          ? (prev.currentPage - 1) * prev.entriesPerPage + eventsData.length
          : prev.currentPage * prev.entriesPerPage + 1, // At least one more page
        totalPages: isLastPage 
          ? prev.currentPage 
          : prev.currentPage + 1, // At least one more page
      }));
    }
  }, [totalEvents, pagination.entriesPerPage, eventsData.length, limit]);

  const handleSelectEvent = (eventId: string) => {
    setSelectedEvents((prev) =>
      prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedEvents(filteredEvents.map((event) => event.webinarId));
    } else {
      setSelectedEvents([]);
    }
  };

  const handleFiltersChange = (newFilters: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    // Reset to page 1 when filters change
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };
  
  // Reset to page 1 when search value changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, [debouncedValue]);

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500 dark:text-muted-foreground mb-4">Failed to load events</p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  return (
    <>
      <Header>
        <HeaderTitle>Events and Sessions</HeaderTitle>
      </Header>

      <div className="px-8 py-5 min-h-[calc(100vh-3.4rem)]">
        {/* Filters */}
        <EventsFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          instructors={[]}
          basePath="/instructor/events"
        />

        {/* Table */}
        {isLoading ? (
          <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card p-6">
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          </div>
        ) : (
          <EventsTable
            events={filteredEvents}
            selectedEvents={selectedEvents}
            onSelectEvent={handleSelectEvent}
            onSelectAll={handleSelectAll}
            basePath="/instructor/events"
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

