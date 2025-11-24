"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, User, FileText, Download, Image as ImageIcon, Eye } from "lucide-react";
import { supportApi, SupportTicket, Attachment } from "@/services/support-api";
import { toast } from "sonner";
import { format } from "date-fns";

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.ticketId as string;

  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTicket = async () => {
      setLoading(true);
      try {
        const ticketData = await supportApi.getTicket(ticketId);
        setTicket(ticketData);
        
        // Check if ticket response includes attachments
        const ticketAny = ticketData as any;
        if (ticketAny?.attachments && Array.isArray(ticketAny.attachments)) {
          setAttachments(ticketAny.attachments);
        } else {
          // Fetch attachments separately if not included in ticket response
          try {
            const attachmentsResponse = await supportApi.getAttachments(ticketId);
            // Handle different response structures
            const attachmentsList = attachmentsResponse?.attachments || 
                                   (Array.isArray(attachmentsResponse) ? attachmentsResponse : []);
            setAttachments(Array.isArray(attachmentsList) ? attachmentsList : []);
          } catch (attachmentError: any) {
            // If attachments endpoint doesn't exist or fails, just log and continue
            console.warn("Could not fetch attachments:", attachmentError);
            setAttachments([]);
          }
        }
      } catch (error: any) {
        console.error("Error fetching ticket:", error);
        toast.error("Failed to load ticket details");
        if (error.response?.status === 404) {
          router.push("/support/tickets");
        }
      } finally {
        setLoading(false);
      }
    };

    if (ticketId) {
      fetchTicket();
    }
  }, [ticketId, router]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-yellow-100 text-yellow-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "normal":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace("_", " ").split(" ").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  const formatPriority = (priority: string) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  if (loading) {
    return (
      <>
        <Header>
          <HeaderTitle>Ticket Details</HeaderTitle>
        </Header>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Loading ticket details...</div>
          </div>
        </div>
      </>
    );
  }

  if (!ticket) {
    return (
      <>
        <Header>
          <HeaderTitle>Ticket Details</HeaderTitle>
        </Header>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Ticket Not Found</h3>
              <p className="text-sm text-gray-600 mb-4">
                The ticket you're looking for doesn't exist.
              </p>
              <Button onClick={() => router.push("/support/tickets")}>
                Back to Tickets
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header>
        <HeaderTitle>Ticket Details</HeaderTitle>
      </Header>
      <div className="p-6 bg-gray-50">
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => router.push("/support/tickets")}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tickets
          </Button>
        </div>

        <div className="bg-white rounded-lg border border-[#E4E4E4] p-6">
          {/* Header Section */}
          <div className="mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-semibold text-[#333] mb-2">
                  {ticket.subject}
                </h1>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(ticket.status)}>
                    {formatStatus(ticket.status)}
                  </Badge>
                  <Badge className={getPriorityColor(ticket.priority)}>
                    {formatPriority(ticket.priority)}
                  </Badge>
                  <span className="text-sm text-[#666]">
                    #{ticket.supportTicketId.slice(0, 8)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <Separator className="my-6" />

          {/* Details Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-[#666] mb-1">Created Date</div>
                <div className="flex items-center text-[#333]">
                  <Calendar className="mr-2 h-4 w-4" />
                  {format(new Date(ticket.createdAt), "MMM dd, yyyy 'at' h:mm a")}
                </div>
              </div>

              {ticket.updatedAt && ticket.updatedAt !== ticket.createdAt && (
                <div>
                  <div className="text-sm font-medium text-[#666] mb-1">Last Updated</div>
                  <div className="flex items-center text-[#333]">
                    <Calendar className="mr-2 h-4 w-4" />
                    {format(new Date(ticket.updatedAt), "MMM dd, yyyy 'at' h:mm a")}
                  </div>
                </div>
              )}

              {ticket.resolvedAt && (
                <div>
                  <div className="text-sm font-medium text-[#666] mb-1">Resolved Date</div>
                  <div className="flex items-center text-[#333]">
                    <Calendar className="mr-2 h-4 w-4" />
                    {format(new Date(ticket.resolvedAt), "MMM dd, yyyy 'at' h:mm a")}
                  </div>
                </div>
              )}

              {ticket.closedAt && (
                <div>
                  <div className="text-sm font-medium text-[#666] mb-1">Closed Date</div>
                  <div className="flex items-center text-[#333]">
                    <Calendar className="mr-2 h-4 w-4" />
                    {format(new Date(ticket.closedAt), "MMM dd, yyyy 'at' h:mm a")}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium text-[#666] mb-1">Assigned To</div>
                <div className="flex items-center text-[#333]">
                  <User className="mr-2 h-4 w-4" />
                  {ticket.assignedTo || "Unassigned"}
                </div>
              </div>

              {ticket.attachmentsCount !== undefined && ticket.attachmentsCount > 0 && (
                <div>
                  <div className="text-sm font-medium text-[#666] mb-1">Attachments</div>
                  <div className="flex items-center text-[#333]">
                    <FileText className="mr-2 h-4 w-4" />
                    {ticket.attachmentsCount} file{ticket.attachmentsCount !== 1 ? "s" : ""}
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator className="my-6" />

          {/* Description Section */}
          <div>
            <h2 className="text-lg font-semibold text-[#333] mb-3">Description</h2>
            <div className="text-[#333] whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-[#E4E4E4]">
              {ticket.description}
            </div>
          </div>

          {/* Attachments Section */}
          {(attachments.length > 0 || (ticket.attachmentsCount !== undefined && ticket.attachmentsCount > 0)) && (
            <>
              <Separator className="my-6" />
              <div>
                <h2 className="text-lg font-semibold text-[#333] mb-3">
                  Attachments {ticket.attachmentsCount !== undefined && `(${ticket.attachmentsCount})`}
                </h2>
                {attachments.length > 0 ? (
                  <div className="space-y-4">
                    {attachments.map((attachment) => {
                      const isImage = attachment.mimeType?.startsWith("image/") || 
                                     /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(attachment.originalName);
                      
                      return (
                        <div
                          key={attachment.attachmentId}
                          className="p-4 bg-gray-50 rounded-lg border border-[#E4E4E4]"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              {isImage ? (
                                <ImageIcon className="mr-2 h-4 w-4 text-[#666]" />
                              ) : (
                                <FileText className="mr-2 h-4 w-4 text-[#666]" />
                              )}
                              <span className="text-sm font-medium text-[#333]">{attachment.originalName}</span>
                              {attachment.fileSize && (
                                <span className="text-xs text-[#666] ml-2">
                                  ({(attachment.fileSize / 1024).toFixed(1)} KB)
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {isImage && attachment.filePath && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    window.open(attachment.filePath, "_blank");
                                  }}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  if (attachment.filePath) {
                                    window.open(attachment.filePath, "_blank");
                                  }
                                }}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                          {isImage && attachment.filePath && (
                            <div className="mt-3">
                              <img
                                src={attachment.filePath}
                                alt={attachment.originalName}
                                className="max-w-full h-auto max-h-64 rounded border border-[#E4E4E4] cursor-pointer"
                                onClick={() => window.open(attachment.filePath, "_blank")}
                                onError={(e) => {
                                  // Hide image if it fails to load
                                  e.currentTarget.style.display = "none";
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-sm text-[#666]">
                    {ticket.attachmentsCount} attachment(s) - Loading...
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

