"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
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
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Upload, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { createEvent, type CreateEventDto } from "@/services/events-api";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useInstructors } from "@/hooks/use-users";
import { useUser } from "@/hooks/use-user";
import { isSuperadminRole } from "@/lib/role-utils";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { Checkbox } from "@/components/ui/checkbox";
import { BackButton } from "@/app/(auth)/signup/_components/back-button";

export default function NewSchedulePage() {
  const router = useRouter();
  const { user } = useUser();
  const isSuperAdmin = user ? isSuperadminRole(user.roles) : false;
  
  // Fetch organizations only if user is super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isSuperAdmin);
  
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
  
  // For super admin: filter instructors by selected org; for non-super admin: use logged-in user's org. Only fetch when we have an org so API is always called with organizationId (e.g. /users/by-role/Instructor?organizationId=xxx).
  const effectiveOrgId = isSuperAdmin
    ? (formData.organizationId || undefined)
    : (user?.userOrganizations?.[0]?.organizationId ?? undefined);
  const { instructors, loading: instructorsLoading } = useInstructors(
    !!effectiveOrgId,
    effectiveOrgId
  );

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
  });

  const createEventMutation = useMutation({
    mutationFn: ({ data, imageFile }: { data: CreateEventDto; imageFile?: File }) => createEvent(data, imageFile),
    onSuccess: (data) => {
      toast.success("Event created successfully!");
      // Ensure we have a valid ID before navigating
      if (data?.webinarId) {
        router.push(`/admin/events/${data.webinarId}`);
      } else {
        // Fallback: navigate to events list if ID is missing
        console.error("Event created but ID is missing:", data);
        router.push("/admin/events");
      }
    },
    onError: (error: any) => {
      console.error("Error creating event:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to create event";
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
    if (!formData.date) {
      toast.error("Event date is required");
      return;
    }
    if (!formData.time) {
      toast.error("Event time is required");
      return;
    }
    if (!formData.instructorId || !formData.instructorName) {
      toast.error("Instructor/Coach is required");
      return;
    }
    if (formData.pricingType === "paid" && (!formData.price || parseFloat(formData.price) <= 0)) {
      toast.error("Please enter a valid price for paid events");
      return;
    }
    
    // Validate meeting link/platform
    if (!formData.meetingPlatform) {
      toast.error("Please select a meeting platform (Zoom, Microsoft Teams) or provide a custom meeting URL");
      return;
    }
    
    if (formData.meetingPlatform === "custom" && !formData.customMeetingLink.trim()) {
      toast.error("Custom meeting URL is required when selecting custom platform");
      return;
    }

    // Combine date and time
    const dateTime = new Date(formData.date);
    const [hours, minutes] = formData.time.split(":");
    dateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
    const startTime = dateTime.toISOString();

    // Calculate end time based on duration (default to 60 minutes if not provided)
    const durationMinutes = formData.duration
      ? parseInt(formData.duration.replace(/\D/g, ""), 10) || 60
      : 60;
    const endTime = new Date(dateTime.getTime() + durationMinutes * 60000).toISOString();

    // Map type to API format
    const typeMap: Record<string, "coach" | "webinar" | "group_coaching"> = {
      coach: "coach",
      webinar: "webinar",
      "group_coaching": "group_coaching",
      "group coaching": "group_coaching",
    };

    // Map instructor role (assuming instructor dropdown contains role info)
    // For now, defaulting to instructor role
    const hostRole: "learner" | "instructor" | "company_admin" = "instructor";

    // Prepare event data according to API specification
    const eventData: CreateEventDto = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      type: typeMap[formData.type] || "webinar",
      // hostId is optional - only include if we have it
      ...(formData.instructorId && { hostId: formData.instructorId }),
      hostName: formData.instructorName,
      hostRole: hostRole,
      startTime: startTime,
      endTime: endTime,
      format: "online",
      // Only include capacity if provided
      ...(formData.maxAttendees && { capacity: parseInt(formData.maxAttendees, 10) }),
      registrationRequired: true,
      visibility: formData.visibility,
      status: "scheduled",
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
      // Set meeting platform and link based on selection
      // Only include meetingPlatform if a platform is selected
      ...(formData.meetingPlatform && {
        meetingPlatform: formData.meetingPlatform as "zoom" | "microsoft_teams" | "custom",
      }),
      // Only include meetingLink if custom platform is selected and link is provided
      ...(formData.meetingPlatform === "custom" && formData.customMeetingLink.trim() && {
        meetingLink: formData.customMeetingLink.trim(),
      }),
    };
    
    console.log("Event data being sent to API:", JSON.stringify(eventData, null, 2));

    // Get image file if uploaded
    const imageFile = files.length > 0 ? files[0] : undefined;

    // Pass both event data and image file to createEvent
    createEventMutation.mutate({ data: eventData, imageFile });
  };

  const handleCancel = () => {
    router.push("/admin/events");
  };

  return (
    <div className="flex flex-col">
      <Header>
        <div className="flex items-center gap-2">
          <BackButton />
          <HeaderTitle>Events and Sessions</HeaderTitle>
        </div>
      </Header>

      <div className="px-8 py-5">
        <div className="max-w-4xl mx-auto mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Schedule New Session</h2>
          <p className="text-sm text-gray-600">
            Fill in the detail to create a new session or event.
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
                value={formData.type}
                onValueChange={(value) =>
                  setFormData({ ...formData, type: value })
                }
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
                  setFormData({
                    ...formData,
                    organizationId: value,
                    instructorId: "",
                    instructorName: "",
                  })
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
                <Label className="text-sm font-medium">Duration (minutes)</Label>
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
                    <SelectValue placeholder={instructorsLoading ? "Loading..." : "Select"} />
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
                    />
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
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

          {/* Meeting Platform Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Meeting Platform *</Label>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="meeting-zoom"
                  name="meeting-platform"
                  value="zoom"
                  checked={formData.meetingPlatform === "zoom"}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meetingPlatform: e.target.value as "zoom",
                      customMeetingLink: "",
                    })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <Label
                  htmlFor="meeting-zoom"
                  className="text-sm font-normal cursor-pointer"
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
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meetingPlatform: e.target.value as "microsoft_teams",
                      customMeetingLink: "",
                    })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <Label
                  htmlFor="meeting-teams"
                  className="text-sm font-normal cursor-pointer"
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
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      meetingPlatform: e.target.value as "custom",
                    })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                />
                <Label
                  htmlFor="meeting-custom"
                  className="text-sm font-normal cursor-pointer"
                >
                  Custom Meeting URL
                </Label>
              </div>
              
              {formData.meetingPlatform === "custom" && (
                <div className="ml-6 mt-2">
                  <Input
                    type="url"
                    placeholder="https://meet.example.com/your-meeting-id"
                    value={formData.customMeetingLink}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        customMeetingLink: e.target.value,
                      })
                    }
                    className="h-10"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the full meeting URL (e.g., Zoom, Google Meet, or other platform)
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
              disabled={createEventMutation.isPending}
            >
              {createEventMutation.isPending ? "Creating..." : "Create Session"}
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

