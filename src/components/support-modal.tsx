"use client";

import { useState, useEffect } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Ticket, MessageSquare, Lightbulb, Star, X as XIcon, ArrowLeft, Paperclip } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { supportApi, SupportTicket } from "@/services/support-api";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminRole } from "@/lib/role-utils";

interface SupportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SupportModal({ open, onOpenChange }: SupportModalProps) {
  const [activeTab, setActiveTab] = useState("support-ticket");
  const router = useRouter();
  const { user } = useAuth();
  const isSuperAdmin = user ? isSuperadminRole(user.roles) : false;

  const handleViewAllTickets = () => {
    onOpenChange(false);
    router.push("/support/tickets");
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="w-full sm:max-w-lg flex flex-col [&>button]:hidden"
      >
        <SheetHeader className="border-b pb-4 flex-shrink-0 relative">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-semibold">Support</SheetTitle>
            <div className="flex items-center gap-3">
              {isSuperAdmin && (
                <Button
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleViewAllTickets}
                >
                  View All Tickets
                </Button>
              )}
              <button
                onClick={() => onOpenChange(false)}
                className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400"
                aria-label="Close"
              >
                <XIcon className="h-4 w-4 text-gray-600" />
              </button>
            </div>
          </div>
        </SheetHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4 flex flex-col flex-1 min-h-0 overflow-hidden">
          <TabsList className="w-fit h-11 rounded-sm justify-center mx-auto flex-shrink-0 px-2">
            <TabsTrigger 
              value="support-ticket" 
              className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none flex items-center gap-2"
            >
              <Ticket className="h-4 w-4" />
              <span className="hidden sm:inline">Support Ticket</span>
              <span className="sm:hidden">Ticket</span>
            </TabsTrigger>
            <TabsTrigger 
              value="feedback" 
              className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none flex items-center gap-2"
            >
              <MessageSquare className="h-4 w-4" />
              Feedback
            </TabsTrigger>
            <TabsTrigger 
              value="new-idea" 
              className="h-9 flex-initial rounded px-4 data-[state=active]:shadow-none flex items-center gap-2"
            >
              <Lightbulb className="h-4 w-4" />
              <span className="hidden sm:inline">New Idea</span>
              <span className="sm:hidden">Idea</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="support-ticket" className="mt-6 flex flex-col flex-1 min-h-0 overflow-y-auto">
            <SupportTicketTab />
          </TabsContent>

          <TabsContent value="feedback" className="mt-6 flex flex-col flex-1 min-h-0 overflow-y-auto">
            <FeedbackTab />
          </TabsContent>

          <TabsContent value="new-idea" className="mt-6 flex flex-col flex-1 min-h-0 overflow-y-auto">
            <NewIdeaTab />
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

function SupportTicketTab() {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoadingTickets, setIsLoadingTickets] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);

  // Fetch tickets on component mount and when form is closed
  // Only fetch tickets created by the current user
  useEffect(() => {
    if (!showForm && user) {
      fetchTickets();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showForm, user]);

  const fetchTickets = async () => {
    if (!user?.userId) {
      setIsLoadingTickets(false);
      setTickets([]);
      return;
    }

    setIsLoadingTickets(true);
    try {
      // Fetch tickets - backend should return only current user's tickets when all is not set
      // We explicitly don't pass all: true to ensure we only get user's own tickets
      const response = await supportApi.getTickets();
      console.log("Tickets API response:", response);
      
      // Handle different possible response structures
      let ticketsList: SupportTicket[] = [];
      const responseAny = response as any;
      
      if (Array.isArray(responseAny)) {
        // If response is directly an array
        ticketsList = responseAny;
      } else if (responseAny?.tickets && Array.isArray(responseAny.tickets)) {
        // If response has a tickets property
        ticketsList = responseAny.tickets;
      } else if (responseAny?.data) {
        // If response is wrapped in data property
        if (Array.isArray(responseAny.data)) {
          ticketsList = responseAny.data;
        } else if (responseAny.data?.tickets && Array.isArray(responseAny.data.tickets)) {
          ticketsList = responseAny.data.tickets;
        }
      } else if (responseAny?.items && Array.isArray(responseAny.items)) {
        // If response uses items property (like some other APIs)
        ticketsList = responseAny.items;
      }
      
      // Filter to only show tickets created by the current user (client-side safety check)
      const userTickets = ticketsList.filter(
        (ticket) => ticket.userId === user.userId
      );
      
      console.log("Parsed tickets list (filtered by user):", userTickets);
      setTickets(userTickets);
      setHasLoadedOnce(true);
    } catch (error: any) {
      console.error("Error fetching tickets:", error);
      console.error("Error response:", error.response?.data);
      
      // Handle 403 Forbidden - user is not a superadmin
      if (error.response?.status === 403) {
        // Non-superadmins cannot view tickets - show empty state
        setTickets([]);
        setHasLoadedOnce(true);
        // Don't show error toast for 403 - it's expected for non-superadmins
      } else {
        // Other errors - show toast only if we've loaded tickets before
        if (hasLoadedOnce) {
          toast.error("Failed to refresh tickets");
        }
      }
    } finally {
      setIsLoadingTickets(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes
      
      // Check each file size
      const invalidFiles = newFiles.filter(file => file.size > maxSize);
      
      if (invalidFiles.length > 0) {
        setFileError(`File size must be less than 5MB. ${invalidFiles.length} file(s) exceeded the limit.`);
        // Reset the input
        e.target.value = "";
        return;
      }
      
      // Clear any previous errors
      setFileError(null);
      setFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!subject.trim() || !description.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await supportApi.createTicket({
        subject: subject.trim(),
        description: description.trim(),
        files: files.length > 0 ? files : undefined,
      });

      console.log("Ticket created successfully:", result);
      toast.success("Support ticket created successfully!");
      
      // Reset form
      setSubject("");
      setDescription("");
      setFiles([]);
      setShowForm(false);
      
      // Small delay to ensure backend has processed the ticket
      setTimeout(async () => {
        await fetchTickets();
      }, 500);
    } catch (error: any) {
      console.error("Error creating ticket:", error);
      console.error("Error response:", error.response?.data);
      const errorMessage = error.response?.data?.message || error.message || "Failed to create support ticket. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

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
        return "bg-blue-100 text-blue-800";
      case "low":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (!showForm) {
    return (
      <div className="flex flex-col flex-1 min-h-0 px-4">
        {isLoadingTickets ? (
          <div className="flex flex-col items-center justify-center flex-1">
            <div className="relative mr-3">
              <div className="w-8 h-8 rounded-full border-2 border-gray-300"></div>
              <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-sm text-gray-600 mt-4">Loading tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <>
            <div className="flex flex-col items-center justify-center flex-1 pb-40">
              <div className="rounded-full bg-gray-100 p-6 mb-4">
                <Ticket className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No Support Ticket</h3>
              <p className="text-sm text-gray-600 text-center">
                You have no support tickets yet. Need help? Create one now.
              </p>
            </div>
            <div className="pb-4">
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-12 p-5 text-lg"
                onClick={() => setShowForm(true)}
              >
                Create New Ticket
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
              <div className="space-y-3 mb-4">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.supportTicketId}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-base flex-1">{ticket.subject}</h3>
                      <div className="flex items-center gap-2 ml-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                            ticket.status
                          )}`}
                        >
                          {ticket.status.replace("_", " ").toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {ticket.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-3">
                        {ticket.attachmentsCount && ticket.attachmentsCount > 0 && (
                          <span className="flex items-center gap-1">
                            <Paperclip className="h-3 w-3" />
                            {ticket.attachmentsCount}
                          </span>
                        )}
                      </div>
                      <span>{formatDate(ticket.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="pb-4">
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-12 p-5 text-lg"
                onClick={() => setShowForm(true)}
              >
                Create New Ticket
              </Button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 px-4">
      <div className="flex flex-col flex-1">
        <button
          onClick={() => setShowForm(false)}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-4 w-fit"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <h2 className="text-lg font-semibold mb-1">Create New Support Ticket</h2>
        <p className="text-sm text-gray-600 mb-6">
          Tell us about your issue so our team can assist you quickly.
        </p>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium mb-3 block">
              Subject
            </label>
            <Input
              placeholder="Enter here"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">
              Description <span className="text-gray-500 font-normal">(Max 5000 characters)</span>
            </label>
            <Textarea
              placeholder="Describe your issue here"
              value={description}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= 5000) {
                  setDescription(value);
                }
              }}
              maxLength={5000}
              className="min-h-40 max-h-40 overflow-y-auto resize-none"
              style={{ fieldSizing: 'fixed' } as React.CSSProperties}
            />
            <div className="flex justify-end mt-2">
              <p className="text-sm text-gray-500">
                {description.length}/5000
              </p>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">
              Attachments (Optional) <span className="text-gray-500 font-normal">5MB</span>
            </label>
            <label>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <Button
                type="button"
                variant="outline"
                className="flex items-center gap-2"
                onClick={() => {
                  setFileError(null);
                  document.getElementById("file-upload")?.click();
                }}
              >
                <Paperclip className="h-4 w-4" />
                Add File
              </Button>
            </label>
            {fileError && (
              <p className="text-sm text-red-600 mt-2">{fileError}</p>
            )}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <Paperclip className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <span className="text-sm text-gray-700 truncate">
                        {file.name}
                      </span>
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(index)}
                      className="ml-2 p-1 hover:bg-gray-200 rounded transition-colors"
                      aria-label="Remove file"
                    >
                      <XIcon className="h-4 w-4 text-gray-500" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="pb-4">
        <Button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-12 p-5 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Submit New Ticket"}
        </Button>
      </div>
    </div>
  );
}

function FeedbackTab() {
  const [rating, setRating] = useState<number>(0);
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    if (!feedback.trim()) {
      toast.error("Please provide your feedback");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await supportApi.submitFeedback({
        rating,
        feedbackText: feedback.trim(),
      });

      console.log("Feedback submitted successfully:", result);
      toast.success("Thank you for your feedback!");
      
      // Reset form
      setRating(0);
      setFeedback("");
    } catch (error: any) {
      console.error("Error submitting feedback:", error);
      console.error("Error response:", error.response?.data);
      const errorMessage = error.response?.data?.message || error.message || "Failed to submit feedback. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 px-4">
      <div className="flex flex-col flex-1">
        <h2 className="text-lg font-semibold mb-1">Rate Your LMS Experience</h2>
        <p className="text-sm text-gray-600 mb-8">
          We value your feedback to improve platform.
        </p>

        <div className="space-y-8">
          <div>
            <label className="text-sm font-medium mb-3 block">
              How would you rate your overall experience?
            </label>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-9 w-9 ${
                      star <= rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "fill-none stroke-gray-300 text-gray-300"
                    }`}
                    strokeWidth={star <= rating ? 0 : 1.5}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">
              What would you like to improve? <span className="text-gray-500 font-normal">(Max 5000 characters)</span>
            </label>
            <Textarea
              placeholder="Tell us how we can improve your experience."
              value={feedback}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= 5000) {
                  setFeedback(value);
                }
              }}
              maxLength={5000}
              className="min-h-40 max-h-40 overflow-y-auto resize-none"
              style={{ fieldSizing: 'fixed' } as React.CSSProperties}
            />
            <div className="flex justify-end mt-2">
              <p className="text-sm text-gray-500">
                {feedback.length}/5000
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="pb-4">
        <Button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-12 p-5 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Submit Feedback"}
        </Button>
      </div>
    </div>
  );
}

function NewIdeaTab() {
  const [whatToDo, setWhatToDo] = useState("");
  const [howItHelps, setHowItHelps] = useState("");
  const [importance, setImportance] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Map frontend importance values to backend values
  const mapImportanceToBackend = (importance: string | null): string | undefined => {
    if (!importance) return undefined;
    const mapping: Record<string, string> = {
      "not-important": "not_important",
      "somewhat-important": "somewhat_important",
      "important": "important",
      "critical": "critical",
    };
    return mapping[importance];
  };

  const handleSubmit = async () => {
    if (!whatToDo.trim() || !howItHelps.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!importance) {
      toast.error("Please select an importance level");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await supportApi.submitIdea({
        whatToDo: whatToDo.trim(),
        howItHelps: howItHelps.trim(),
        importanceLevel: mapImportanceToBackend(importance)!,
        email: email.trim() || undefined,
      });

      console.log("Idea submitted successfully:", result);
      toast.success("Your idea has been submitted successfully!");
      
      // Reset form
      setWhatToDo("");
      setHowItHelps("");
      setImportance(null);
      setEmail("");
    } catch (error: any) {
      console.error("Error submitting idea:", error);
      console.error("Error response:", error.response?.data);
      const errorMessage = error.response?.data?.message || error.message || "Failed to submit idea. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 px-4">
      <div className="flex flex-col flex-1">
        <h2 className="text-lg font-semibold mb-4">Submit a new idea</h2>

        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium mb-3 block">
              What would you like to be able to do? <span className="text-gray-500 font-normal">(Max 5000 characters)</span>
            </label>
            <Textarea
              placeholder="Describe the feature or improvement you're envisioning..."
              value={whatToDo}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= 5000) {
                  setWhatToDo(value);
                }
              }}
              maxLength={5000}
              className="min-h-32 max-h-32 overflow-y-auto resize-none"
              style={{ fieldSizing: 'fixed' } as React.CSSProperties}
            />
            <div className="flex justify-end mt-2">
              <p className="text-sm text-gray-500">
                {whatToDo.length}/5000
              </p>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">
              How would that help you? <span className="text-gray-500 font-normal">(Max 5000 characters)</span>
            </label>
            <Textarea
              placeholder="Explain the impact this feature would have on your workflow or experience..."
              value={howItHelps}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= 5000) {
                  setHowItHelps(value);
                }
              }}
              maxLength={5000}
              className="min-h-32 max-h-32 overflow-y-auto resize-none"
              style={{ fieldSizing: 'fixed' } as React.CSSProperties}
            />
            <div className="flex justify-end mt-2">
              <p className="text-sm text-gray-500">
                {howItHelps.length}/5000
              </p>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">
              Importance Level
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setImportance("not-important")}
                className={`px-6 py-4 rounded-md text-sm font-medium transition-colors ${
                  importance === "not-important"
                    ? "bg-gray-200 text-gray-800"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Not Important
              </button>
              <button
                type="button"
                onClick={() => setImportance("somewhat-important")}
                className={`px-6 py-4 rounded-md text-sm font-medium transition-colors ${
                  importance === "somewhat-important"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                }`}
              >
                Somewhat Important
              </button>
              <button
                type="button"
                onClick={() => setImportance("important")}
                className={`px-6 py-4 rounded-md text-sm font-medium transition-colors ${
                  importance === "important"
                    ? "bg-orange-100 text-orange-800"
                    : "bg-orange-50 text-orange-600 hover:bg-orange-100"
                }`}
              >
                Important
              </button>
              <button
                type="button"
                onClick={() => setImportance("critical")}
                className={`px-6 py-4 rounded-md text-sm font-medium transition-colors ${
                  importance === "critical"
                    ? "bg-red-100 text-red-800"
                    : "bg-red-50 text-red-600 hover:bg-red-100"
                }`}
              >
                Critical
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">
              Email Address (Optional)
            </label>
            <Input
              type="email"
              placeholder="abc@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
      </div>
      <div className="pb-4">
        <Button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-12 p-5 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Submit Idea"}
        </Button>
      </div>
    </div>
  );
}

