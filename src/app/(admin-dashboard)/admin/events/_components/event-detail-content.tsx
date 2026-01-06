"use client";

import { Header, HeaderTitle } from "@/components/header";
import { CircleChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getEventById, type Participant } from "@/services/events-api";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Copy, Share2, MessageCircle, CheckCircle2, Edit } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Label } from "@/components/ui/label";
import { usePermission } from "@/hooks/use-permission";

interface RegisteredLearner {
  id: string;
  learnerName: string;
  email: string;
  bookingStatus: "confirmed" | "pending" | "cancelled" | "waitlisted";
}

// Convert API participants to RegisteredLearner format
function mapParticipantsToRegisteredLearners(participants?: Participant[]): RegisteredLearner[] {
  if (!participants || !Array.isArray(participants)) {
    return [];
  }
  
  return participants.map((participant) => {
    const fullName = [participant.firstName, participant.lastName]
      .filter(Boolean)
      .join(" ")
      .trim() || participant.username || participant.email.split("@")[0];
    
    return {
      id: participant.userId,
      learnerName: fullName,
      email: participant.email,
      bookingStatus: "confirmed" as const, // All registered participants are confirmed
    };
  });
}

interface EventDetailContentProps {
  basePath: string;
}

export function EventDetailContent({ basePath }: EventDetailContentProps) {
  const params = useParams();
  const router = useRouter();
  const eventId = params.id as string;
  const { canEdit } = usePermission("Event", "Events");

  const { data: event, isLoading, error } = useQuery({
    queryKey: ["event", eventId],
    queryFn: () => getEventById(eventId),
    enabled: !!eventId,
  });

  const handleCopyMeetingLink = () => {
    if (event && event.meetingLink) {
      navigator.clipboard.writeText(event.meetingLink);
      toast.success("Meeting link copied to clipboard");
    } else {
      toast.error("No meeting link available");
    }
  };

  const handleShareInvite = () => {
    if (event) {
      const shareData = {
        title: event.title,
        text: event.description || `Join ${event.title}`,
        url: window.location.href,
      };

      if (navigator.share) {
        navigator.share(shareData).catch((err) => {
          console.error("Error sharing:", err);
          toast.error("Failed to share");
        });
      } else {
        // Fallback: copy link to clipboard
        navigator.clipboard.writeText(window.location.href);
        toast.success("Event link copied to clipboard");
      }
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-700";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      case "waitlisted":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-sm text-gray-500 mb-4">Failed to load event</p>
        <Button onClick={() => router.push(basePath)}>
          Back to Events
        </Button>
      </div>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(basePath)}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>Events and Sessions</HeaderTitle>
        </div>
      </Header>

      <div className="px-8 py-5 min-h-[calc(100vh-3.4rem)]">
        {isLoading ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-8 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : event ? (
          <div className="space-y-6 max-w-6xl mx-auto">
            {/* Event Title Section */}
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h1 className="text-3xl font-bold text-gray-900">
                  {event.title}
                </h1>
                <p className="text-sm text-gray-600">
                  View and manage details for this session.
                </p>
              </div>
              <div className="flex items-center gap-3">
                {canEdit && (
                  <Button
                    variant="outline"
                    onClick={() => router.push(`${basePath}/${eventId}/edit`)}
                    className="flex items-center gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Edit Event
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={handleCopyMeetingLink}
                  className="flex items-center gap-2"
                  disabled={!event.meetingLink}
                >
                  <Copy className="h-4 w-4" />
                  Copy Meeting Link
                </Button>
                <Button
                  onClick={handleShareInvite}
                  className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white flex items-center gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  Share Invite
                </Button>
              </div>
            </div>

            {/* Session Details Card */}
            <Card className="border border-[#E4E4E4]">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  Session Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-1 block">
                      Description
                    </Label>
                    <p className="text-sm text-gray-600">
                      {event.description ||
                        "No description provided for this session."}
                    </p>
                  </div>
                  {event.meetingLink && (
                    <div>
                      <Label className="text-sm font-medium text-gray-700 mb-1 block">
                        Meeting Link
                      </Label>
                      <a
                        href={event.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:text-blue-800 underline"
                      >
                        {event.meetingLink}
                      </a>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Registered Learners Section */}
            <Card className="border border-[#E4E4E4]">
              <CardContent className="p-6">
                {(() => {
                  const registeredLearners = mapParticipantsToRegisteredLearners(event.participants);
                  return (
                    <>
                      <h2 className="text-xl font-bold text-gray-900 mb-4">
                        Registered Learner {registeredLearners.length.toString().padStart(2, "0")}
                      </h2>
                      {registeredLearners.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <p className="text-sm">No registered learners for this event yet.</p>
                        </div>
                      ) : (
                        <div className="border border-[#E4E4E4] rounded-lg overflow-hidden">
                          <Table>
                            <TableHeader>
                              <TableRow className="border-b border-[#E4E4E4]">
                                <TableHead className="text-[#989898] text-xs font-medium">
                                  Learner Name
                                </TableHead>
                                <TableHead className="text-[#989898] text-xs font-medium">
                                  Email
                                </TableHead>
                                <TableHead className="text-[#989898] text-xs font-medium">
                                  Booking Status
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {registeredLearners.map((learner) => (
                                <TableRow
                                  key={learner.id}
                                  className="border-b border-[#E4E4E4] last:border-b-0"
                                >
                                  <TableCell className="text-[#333] text-xs font-medium">
                                    {learner.learnerName}
                                  </TableCell>
                                  <TableCell className="text-[#333] text-xs font-medium">
                                    {learner.email}
                                  </TableCell>
                                  <TableCell>
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(
                                        learner.bookingStatus
                                      )}`}
                                    >
                                      <CheckCircle2 className="h-3 w-3" />
                                      {learner.bookingStatus.charAt(0).toUpperCase() +
                                        learner.bookingStatus.slice(1)}
                                    </span>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        ) : null}
      </div>

      {/* Floating Chatbot Button */}
      <div className="fixed bottom-6 right-6 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow cursor-pointer z-50">
        <MessageCircle className="w-6 h-6 text-white" />
      </div>
    </>
  );
}

