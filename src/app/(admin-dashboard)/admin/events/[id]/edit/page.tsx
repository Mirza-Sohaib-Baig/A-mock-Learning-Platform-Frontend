"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { CircleChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { useFileUpload } from "@/hooks/use-file-upload";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Calendar, Clock, Upload, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { updateEvent, getEventById, type UpdateEventDto } from "@/services/events-api";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useInstructors } from "@/hooks/use-users";
import { httpClient } from "@/config/http-client";
import { useUser } from "@/hooks/use-user";
import { isSuperadminRole } from "@/lib/role-utils";
import { useAllOrganizations } from "@/hooks/use-organizations";

export default function EditEventPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;
  const { instructors, loading: instructorsLoading } = useInstructors();
  const { user } = useUser();
  const isSuperAdmin = user ? isSuperadminRole(user.roles) : false;
  
  // Fetch organizations only if user is super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isSuperAdmin);
  
  // Fetch existing event data (both normalized and raw for type mapping)
  const { data: event, isLoading: eventLoading, error: eventError } = useQuery({
    queryKey: ["event", eventId],
    queryFn: async () => {
      // Get both normalized EventCard and raw API response
      const normalizedEvent = await getEventById(eventId);
      // Also fetch raw data to get original type value and organizationId
      try {
        const rawRes = await httpClient.get<any>(`/events/${eventId}`);
        let rawPayload = rawRes.data;
        if (rawPayload && typeof rawPayload === 'object') {
          if ('code' in rawPayload && 'data' in rawPayload && typeof rawPayload.data === 'object') {
            rawPayload = rawPayload.data;
          } else if ((rawPayload as any).data && typeof (rawPayload as any).data === 'object') {
            rawPayload = (rawPayload as any).data;
          }
        }
        const rawEventData = (rawPayload as any)?.data || rawPayload;
        return {
          ...normalizedEvent,
          _rawType: rawEventData?.type, // Store raw type for dropdown mapping
          _rawOrganizationId: rawEventData?.organizationId, // Store organizationId
        };
      } catch {
        return normalizedEvent;
      }
    },
    enabled: !!eventId,
  });

  const [formData, setFormData] = useState({
    title: "",
    type: "",
    description: "",
    category: "",
    duration: "",
    instructorId: "",
    instructorName: "",
    date: undefined as Date | undefined,
    time: "",
    maxAttendees: "",
    meetingPlatform: "" as "" | "google_meet" | "microsoft_teams" | "zoom" | "custom",
    customMeetingLink: "",
    pricingType: "free" as "free" | "paid",
    price: "",
    visibility: "public" as "public" | "private",
    organizationId: "",
  });
  const [removeImage, setRemoveImage] = useState(false);

  const {
    files,
    isDragging,
    errors: fileErrors,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    openFileDialog,
    removeFile,
    getInputProps,
  } = useFileUpload({
    accept: "image/png,image/jpeg,image/jpg",
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
    maxFiles: 1,
    onFilesChange: (newFiles) => {
      // When a new image is uploaded, clear the removeImage flag
      if (newFiles.length > 0) {
        setRemoveImage(false);
      }
    },
  });

  // Populate form when event data loads
  useEffect(() => {
    if (event) {
      // Parse start time to get date and time
      const startDate = event.startTime ? new Date(event.startTime) : undefined;
      const timeString = startDate 
        ? `${String(startDate.getHours()).padStart(2, '0')}:${String(startDate.getMinutes()).padStart(2, '0')}`
        : "";

      // Calculate duration from start and end time
      const durationMinutes = event.startTime && event.endTime
        ? Math.round((new Date(event.endTime).getTime() - new Date(event.startTime).getTime()) / 60000)
        : 60;

      // Determine meeting platform from existing data
      let meetingPlatform: "" | "google_meet" | "microsoft_teams" | "zoom" | "custom" = "";
      if (event.meetingPlatform) {
        if (event.meetingPlatform === "zoom") meetingPlatform = "zoom";
        else if (event.meetingPlatform === "microsoft_teams") meetingPlatform = "microsoft_teams";
        else if (event.meetingLink) meetingPlatform = "custom";
      }

      // Convert type to dropdown format
      // Use raw type from API if available, otherwise use normalized type from EventCard
      let typeValue = "";
      const rawType = (event as any)._rawType;
      const eventType = rawType || event.type;
      
      if (eventType) {
        const typeStr = String(eventType).toLowerCase().trim();
        console.log("Event type (raw from API):", rawType, "EventCard type:", event.type, "Using:", eventType);
        
        // Check for group coaching (handles both "group coaching" and "group_coaching")
        if (typeStr === "group_coaching" || (typeStr.includes("group") && typeStr.includes("coaching"))) {
          typeValue = "group_coaching";
        } 
        // Check for coach/coaching
        else if (typeStr === "coach" || typeStr === "coaching") {
          typeValue = "coach";
        } 
        // Check for webinar
        else if (typeStr === "webinar") {
          typeValue = "webinar";
        }
        
        console.log("Mapped typeValue for dropdown:", typeValue);
      }

      // Determine pricing type and price
      const pricingType = event.price && event.price > 0 ? "paid" : "free";
      const price = event.price ? event.price.toString() : "";

      // Determine visibility (default to public if not set)
      const visibility = (event as any).visibility || "public";
      
      // Get organizationId from event if available
      const organizationId = (event as any)._rawOrganizationId || "";

      setFormData({
        title: event.title || "",
        type: typeValue,
        description: event.description || "",
        category: "",
        duration: durationMinutes.toString(),
        instructorId: "",
        instructorName: event.instructor || "",
        date: startDate,
        time: timeString,
        maxAttendees: event.capacity?.toString() || "",
        meetingPlatform: meetingPlatform,
        customMeetingLink: event.meetingLink || "",
        pricingType: pricingType as "free" | "paid",
        price: price,
        visibility: visibility as "public" | "private",
        organizationId: organizationId,
      });
    }
  }, [event]);

  const updateEventMutation = useMutation({
    mutationFn: ({ data, imageFile }: { data: UpdateEventDto; imageFile?: File }) => 
      updateEvent(eventId, data, imageFile),
    onSuccess: (data) => {
      toast.success("Event updated successfully!");
      router.push(`/admin/events/${eventId}`);
    },
    onError: (error: any) => {
      console.error("Error updating event:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update event";
      toast.error(Array.isArray(errorMessage) ? errorMessage.join(", ") : errorMessage);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.title.trim()) {
      toast.error("Event title is required");
      return;
    }
    if (!formData.type) {
      toast.error("Event type is required");
      return;
    }
    if (!formData.instructorName) {
      toast.error("Instructor/Coach is required");
      return;
    }
    if (formData.pricingType === "paid" && (!formData.price || parseFloat(formData.price) <= 0)) {
      toast.error("Please enter a valid price for paid events");
      return;
    }

    // Map type to API format
    const typeMap: Record<string, "coach" | "webinar" | "group_coaching"> = {
      coach: "coach",
      webinar: "webinar",
      "group_coaching": "group_coaching",
      "group coaching": "group_coaching",
    };

    // Map instructor role (assuming instructor role)
    const hostRole: "learner" | "instructor" | "company_admin" = "instructor";

    // Prepare event data - only include fields that are being updated
    // Note: startTime, endTime, and meetingLink are NOT included as they are uneditable
    const eventData: UpdateEventDto = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      type: typeMap[formData.type] || undefined,
      ...(formData.instructorId && { hostId: formData.instructorId }),
      hostName: formData.instructorName,
      hostRole: hostRole,
      format: "online",
      // Only include capacity if provided
      ...(formData.maxAttendees && { capacity: parseInt(formData.maxAttendees, 10) }),
      registrationRequired: true,
      visibility: formData.visibility,
      // Include accessType based on pricing selection
      accessType: formData.pricingType as "free" | "paid",
      // Include pricing if paid
      ...(formData.pricingType === "paid" && formData.price && {
        priceCents: Math.round(parseFloat(formData.price) * 100),
        currency: "USD",
      }),
      // Include organizationId if super admin selected one
      ...(isSuperAdmin && formData.organizationId && {
        organizationId: formData.organizationId,
      }),
      // Only include meetingPlatform if a platform is selected (but not meetingLink as it's uneditable)
      ...(formData.meetingPlatform && formData.meetingPlatform !== "custom" && {
        meetingPlatform: formData.meetingPlatform as "zoom" | "microsoft_teams",
      }),
      // If user wants to remove image, set imageUrl to null
      ...(removeImage && !files.length && { imageUrl: null }),
    };
    
    console.log("Event data being sent to API:", JSON.stringify(eventData, null, 2));

    // Get image file if uploaded (new image takes precedence over removeImage flag)
    const imageFile = files.length > 0 ? files[0] : undefined;

    // Pass both event data and image file to updateEvent
    updateEventMutation.mutate({ data: eventData, imageFile });
  };

  const handleCancel = () => {
    router.push(`/admin/events/${eventId}`);
  };

  if (eventLoading) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/admin/events")}
              className="text-gray-600 hover:text-gray-900"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Events and Sessions</HeaderTitle>
          </div>
        </Header>
        <div className="px-8 py-5">
          <div className="max-w-4xl mx-auto">Loading event data...</div>
        </div>
      </>
    );
  }

  if (eventError || !event) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/admin/events")}
              className="text-gray-600 hover:text-gray-900"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Events and Sessions</HeaderTitle>
          </div>
        </Header>
        <div className="px-8 py-5">
          <div className="max-w-4xl mx-auto">
            <p className="text-red-600 mb-4">Failed to load event data.</p>
            <Button onClick={() => router.push("/admin/events")}>
              Back to Events
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col">
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/events")}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>Events and Sessions</HeaderTitle>
        </div>
      </Header>

      <div className="px-8 py-5">
        <div className="max-w-4xl mx-auto mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Edit Session</h2>
          <p className="text-sm text-gray-600">
            Update the details of your session or event.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6">
          {/* Event Title and Type */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Title</Label>
              <Input
                placeholder="Enter here"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="h-10"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium">Type</Label>
              <Select
                value={formData.type || undefined}
                onValueChange={(value) =>
                  setFormData({ ...formData, type: value })
                }
                key={formData.type || "empty"}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="coach">Coaching</SelectItem>
                  <SelectItem value="webinar">Webinar</SelectItem>
                  <SelectItem value="group_coaching">Group Coaching</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Description</Label>
            <Textarea
              placeholder="Provide a detailed description of the session.."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="min-h-[120px] resize-none"
            />
          </div>

          {/* Event Pricing */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Event Pricing</Label>
            <div className="flex items-center gap-3">
              {/* Segmented Control */}
              <div className="inline-flex rounded-lg border border-gray-300 bg-gray-100 p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      pricingType: "free",
                      price: "",
                    })
                  }
                  className={`
                    px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap
                    ${
                      formData.pricingType === "free"
                        ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-sm"
                        : "text-gray-700 hover:text-gray-900 bg-transparent"
                    }
                  `}
                >
                  Free
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      pricingType: "paid",
                    })
                  }
                  className={`
                    px-6 py-2 text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap
                    ${
                      formData.pricingType === "paid"
                        ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-sm"
                        : "text-gray-700 hover:text-gray-900 bg-transparent"
                    }
                  `}
                >
                  Paid
                </button>
              </div>
              {/* Price Input */}
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="Enter Event Pricing"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                disabled={formData.pricingType === "free"}
                className={`h-10 w-64 ${
                  formData.pricingType === "free"
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white"
                }`}
              />
            </div>
          </div>

          {/* Visibility */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Visibility</Label>
            <Select
              value={formData.visibility}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  visibility: value as "public" | "private",
                })
              }
            >
              <SelectTrigger className="h-10">
                <SelectValue placeholder="Select Visibility" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="private">Private</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              Visibility settings will apply based on your account type
            </p>
          </div>

          {/* Organization Selection - Only for Super Admin */}
          {isSuperAdmin && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Organization</Label>
              <Select
                value={formData.organizationId}
                onValueChange={(value) =>
                  setFormData({ ...formData, organizationId: value })
                }
                disabled={organizationsLoading}
              >
                <SelectTrigger className="h-10">
                  <SelectValue placeholder={organizationsLoading ? "Loading organizations..." : "Select Organization"} />
                </SelectTrigger>
                <SelectContent>
                  {organizationsLoading ? (
                    <SelectItem value="loading" disabled>
                      Loading organizations...
                    </SelectItem>
                  ) : !organizationsList || organizationsList.length === 0 ? (
                    <SelectItem value="no-orgs" disabled>
                      No organizations available
                    </SelectItem>
                  ) : (
                    organizationsList.map((org) => (
                      <SelectItem key={org.organizationId} value={org.organizationId}>
                        {org.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Select the organization this event will be scheduled for
              </p>
            </div>
          )}

          {/* Details - Two Column Layout */}
          <div className="grid grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Category/Topic</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    setFormData({ ...formData, category: value })
                  }
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="career">Career Development</SelectItem>
                    <SelectItem value="technical">Technical Skills</SelectItem>
                    <SelectItem value="soft-skills">Soft Skills</SelectItem>
                    <SelectItem value="leadership">Leadership</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Duration</Label>
                <Input
                  placeholder="eg: 60 minutes"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                  className="h-10"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Add Instructor/Coach</Label>
                <Select
                  value={formData.instructorId}
                  onValueChange={(value) => {
                    const selectedInstructor = instructors.find((inst) => inst.userId === value);
                    setFormData({
                      ...formData,
                      instructorId: value,
                      instructorName: selectedInstructor?.fullName || "",
                    });
                  }}
                  disabled={instructorsLoading}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder={instructorsLoading ? "Loading..." : formData.instructorName || "Select"} />
                  </SelectTrigger>
                  <SelectContent>
                    {instructorsLoading ? (
                      <SelectItem value="loading" disabled>
                        Loading instructors...
                      </SelectItem>
                    ) : instructors.length === 0 ? (
                      <SelectItem value="no-instructors" disabled>
                        No instructors available
                      </SelectItem>
                    ) : (
                      instructors.map((instructor) => (
                        <SelectItem key={instructor.userId} value={instructor.userId}>
                          {instructor.fullName}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Date & Time</Label>
                <div className="space-y-2">
                  <DatePicker
                    date={formData.date}
                    onDateChange={(date) =>
                      setFormData({ ...formData, date: date || undefined })
                    }
                    placeholder="mm/dd/yyyy --:--"
                    className="h-10"
                    disabled={true}
                  />
                  <div className="relative">
                    <Input
                      type="time"
                      placeholder="--:--"
                      value={formData.time}
                      onChange={(e) =>
                        setFormData({ ...formData, time: e.target.value })
                      }
                      className="h-10 pl-10"
                      disabled={true}
                    />
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500">Date and time cannot be changed</p>
                  <p className="text-xs text-gray-500">
                    Event time shown in your time zone
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Max Attendees</Label>
                <Input
                  type="number"
                  placeholder="eg: 20"
                  value={formData.maxAttendees}
                  onChange={(e) =>
                    setFormData({ ...formData, maxAttendees: e.target.value })
                  }
                  className="h-10"
                />
              </div>
            </div>
          </div>

          {/* Meeting Platform Selection - Read Only */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Meeting Platform</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="meeting-zoom"
                  name="meeting-platform"
                  value="zoom"
                  checked={formData.meetingPlatform === "zoom"}
                  disabled={true}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <Label
                  htmlFor="meeting-zoom"
                  className="text-sm font-normal"
                >
                  Zoom (Auto-generate link)
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="meeting-teams"
                  name="meeting-platform"
                  value="microsoft_teams"
                  checked={formData.meetingPlatform === "microsoft_teams"}
                  disabled={true}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <Label
                  htmlFor="meeting-teams"
                  className="text-sm font-normal"
                >
                  Microsoft Teams (Auto-generate link)
                </Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="meeting-custom"
                  name="meeting-platform"
                  value="custom"
                  checked={formData.meetingPlatform === "custom"}
                  disabled={true}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <Label
                  htmlFor="meeting-custom"
                  className="text-sm font-normal"
                >
                  Custom Meeting URL
                </Label>
              </div>
              
              {formData.meetingPlatform === "custom" && formData.customMeetingLink && (
                <div className="ml-6 mt-2">
                  <Input
                    type="url"
                    placeholder="https://meet.example.com/your-meeting-id"
                    value={formData.customMeetingLink}
                    className="h-10"
                    disabled={true}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Meeting link cannot be changed
                  </p>
                </div>
              )}
              {formData.meetingPlatform !== "custom" && event.meetingLink && (
                <div className="ml-6 mt-2">
                  <Input
                    type="url"
                    value={event.meetingLink}
                    className="h-10"
                    disabled={true}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Meeting link cannot be changed
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Cover Image Upload */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Upload Optional Cover Image
            </Label>
            {event.imageUrl && !files.length && !removeImage && (
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-gray-600">Current image:</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRemoveImage(true);
                      // Clear any uploaded files if user wants to remove
                      if (files.length > 0) {
                        removeFile(files[0].id);
                      }
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    Remove Image
                  </Button>
                </div>
                <img
                  src={event.imageUrl}
                  alt="Current cover"
                  className="max-h-48 rounded-lg border border-gray-200"
                />
              </div>
            )}
            {removeImage && !files.length && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  Current image will be removed when you save changes.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRemoveImage(false)}
                  className="mt-2"
                >
                  Cancel Remove
                </Button>
              </div>
            )}
            <div
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              data-dragging={isDragging || undefined}
              data-files={files.length > 0 || undefined}
              className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors data-[dragging=true]:border-blue-500 data-[dragging=true]:bg-blue-50"
              onClick={openFileDialog}
            >
              <input
                {...getInputProps()}
                className="sr-only"
                aria-label="Upload cover image"
              />
              {files.length > 0 ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-center">
                    <img
                      src={files[0].preview}
                      alt="Preview"
                      className="max-h-48 rounded-lg"
                    />
                  </div>
                  <p className="text-sm text-gray-600">{files[0].name}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(files[0].id);
                    }}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <>
                  <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-1">
                    Upload a file and drag and drop
                  </p>
                  <p className="text-xs text-gray-500">
                    PNG, JPEG up to 10 Mb
                  </p>
                </>
              )}
            </div>
            {fileErrors.length > 0 && (
              <div className="text-sm text-red-600">
                {fileErrors.map((error, index) => (
                  <p key={index}>{error}</p>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="px-6"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white px-6"
              disabled={updateEventMutation.isPending}
            >
              {updateEventMutation.isPending ? "Updating..." : "Update Session"}
            </Button>
          </div>
        </form>
      </div>

      {/* Floating Chatbot Button */}
      <div className="fixed bottom-6 right-6 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow cursor-pointer z-50">
        <MessageCircle className="w-6 h-6 text-white" />
      </div>
    </div>
  );
}

