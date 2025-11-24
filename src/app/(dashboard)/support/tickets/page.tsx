"use client";

import { useState, useEffect } from "react";
import { Header, HeaderTitle } from "@/components/header";
import { SupportTicketsTable } from "./_components/support-tickets-table";
import { SupportTicketsFilters } from "./_components/support-tickets-filters";
import { SupportTicketsPagination } from "./_components/support-tickets-pagination";
import { supportApi, SupportTicket } from "@/services/support-api";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminRole } from "@/lib/role-utils";

export default function SupportTicketsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 500);
  const isSuperAdmin = user ? isSuperadminRole(user.roles) : false;
  
  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Only fetch tickets if user is superadmin
    if (!isSuperAdmin) {
      setLoading(false);
      return;
    }
    const fetchTickets = async () => {
      setLoading(true);
      try {
        // If priority filtering or search is active, we need to fetch all tickets for client-side filtering
        // Otherwise, use server-side pagination
        const needsClientSideFiltering = filters.priority !== "all" || !!debouncedValue;
        
        const params: any = {};
        
        // If doing client-side filtering, fetch all tickets (don't set limit/offset)
        // Otherwise, use server-side pagination
        if (!needsClientSideFiltering) {
          params.limit = pagination.entriesPerPage;
          params.offset = (pagination.currentPage - 1) * pagination.entriesPerPage;
        }
        
        // Only superadmins can access this endpoint
        // The backend will return 403 for non-superadmins
        
        // Note: We do search client-side to ensure it works by ticket name/subject
        // Note: Backend supports 'status' filter
        // Priority filtering is done client-side (backend doesn't support it yet)
        if (filters.status !== "all") params.status = filters.status;
        
        console.log("Fetching tickets with params:", params);
        const response = await supportApi.getTickets(params);
        
        // Handle different possible response structures
        let ticketsList: SupportTicket[] = [];
        const responseAny = response as any;
        
        if (Array.isArray(responseAny)) {
          ticketsList = responseAny;
        } else if (responseAny?.tickets && Array.isArray(responseAny.tickets)) {
          ticketsList = responseAny.tickets;
        } else if (responseAny?.data) {
          if (Array.isArray(responseAny.data)) {
            ticketsList = responseAny.data;
          } else if (responseAny.data?.tickets && Array.isArray(responseAny.data.tickets)) {
            ticketsList = responseAny.data.tickets;
          }
        } else if (responseAny?.items && Array.isArray(responseAny.items)) {
          ticketsList = responseAny.items;
        }
        
        // Apply client-side filtering for priority and search
        let filteredTickets = ticketsList;
        
        // Apply priority filter
        if (filters.priority !== "all") {
          filteredTickets = filteredTickets.filter(
            (ticket) => ticket.priority === filters.priority
          );
        }
        
        // Apply search filter client-side (always filter by subject/name)
        // This ensures search works consistently regardless of backend support
        if (debouncedValue) {
          const searchLower = debouncedValue.toLowerCase().trim();
          filteredTickets = filteredTickets.filter(
            (ticket) =>
              ticket.subject?.toLowerCase().includes(searchLower)
          );
        }
        
        // Apply client-side pagination if we did client-side filtering
        let paginatedTickets = filteredTickets;
        let total = responseAny?.total || filteredTickets.length;
        
        if (needsClientSideFiltering) {
          // Client-side pagination
          const startIndex = (pagination.currentPage - 1) * pagination.entriesPerPage;
          const endIndex = startIndex + pagination.entriesPerPage;
          paginatedTickets = filteredTickets.slice(startIndex, endIndex);
          total = filteredTickets.length;
        } else {
          // Server-side pagination - use backend total
          total = responseAny?.total || filteredTickets.length;
        }
        
        setTickets(paginatedTickets);
        setPagination(prev => ({
          ...prev,
          totalEntries: total,
          totalPages: Math.ceil(total / prev.entriesPerPage) || 1,
        }));
      } catch (error: any) {
        console.error("Error fetching tickets:", error);
        console.error("Error response:", error.response?.data);
        toast.error("Failed to load tickets");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [debouncedValue, filters, pagination.currentPage, pagination.entriesPerPage, isSuperAdmin, refreshTrigger]);

  // Show loading state while auth is loading
  if (authLoading) {
    return (
      <>
        <Header>
          <HeaderTitle>Support Tickets</HeaderTitle>
        </Header>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading...</div>
          </div>
        </div>
      </>
    );
  }

  // Only superadmins can view support tickets
  if (!isSuperAdmin) {
    return (
      <>
        <Header>
          <HeaderTitle>Support Tickets</HeaderTitle>
        </Header>
        <div className="p-6 bg-gray-50">
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Access Denied</h3>
              <p className="text-sm text-gray-600">
                Only superadmins can view support tickets.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header>
        <HeaderTitle>Support Tickets</HeaderTitle>
      </Header>
      <div className="p-6 bg-gray-50">
        <SupportTicketsFilters
          filters={{ ...filters, search: searchValue }}
          onFiltersChange={(newFilters) => {
            console.log("Filters changed:", newFilters);
            setSearchValue(newFilters.search);
            setFilters({
              status: newFilters.status,
              priority: newFilters.priority,
            });
            setPagination(prev => ({ ...prev, currentPage: 1 }));
          }}
        />

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading tickets...</div>
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">No tickets found</div>
          </div>
        ) : (
          <>
            <SupportTicketsTable 
              tickets={tickets} 
              onTicketUpdated={() => {
                // Trigger a refetch by incrementing refresh trigger
                setRefreshTrigger(prev => prev + 1);
              }}
            />
            <SupportTicketsPagination
              pagination={pagination}
              onPaginationChange={(newPagination) => {
                setPagination(prev => ({ ...prev, ...newPagination }));
              }}
            />
          </>
        )}
      </div>
    </>
  );
}

