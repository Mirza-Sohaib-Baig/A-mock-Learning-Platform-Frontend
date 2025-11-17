"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { type EventCard } from "@/services/events-api";
import { Lightbulb } from "lucide-react";
import { useMemo, useState } from "react";
import Image from "next/image";

// Google Calendar Icon - matches the actual Google Calendar app icon design
// Save the SVG file as: public/images/google-calendar-icon.svg
// The icon will be automatically scaled to 20x20px
function GoogleCalendarIcon({ className }: { className?: string }) {
  const [imageError, setImageError] = useState(false);
  
  if (imageError) {
    // Fallback SVG - accurate Google Calendar icon with colors
    return (
      <svg className={className} viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
        {/* Calendar body - blue background */}
        <rect x="4" y="7" width="16" height="13" rx="1.5" fill="#4285F4"/>
        {/* Top section with colored stripes - these are the key visual element */}
        <rect x="4" y="7" width="16" height="5" rx="1.5" fill="#4285F4"/>
        <rect x="4" y="7" width="16" height="1.8" fill="#EA4335"/>
        <rect x="4" y="8.8" width="16" height="1.6" fill="#FBBC04"/>
        <rect x="4" y="10.4" width="16" height="1.6" fill="#34A853"/>
        {/* Calendar binding loops at top */}
        <path d="M8 5.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5V7H8V5.5z" fill="#5F6368"/>
        <path d="M15 5.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5V7H15V5.5z" fill="#5F6368"/>
        {/* Date number in white */}
        <text x="12" y="19.5" textAnchor="middle" fontSize="11" fill="white" fontWeight="500" fontFamily="'Google Sans', Roboto, Arial, sans-serif">31</text>
      </svg>
    );
  }
  
  // Try to use image file if available
  return (
    <div className={className} style={{ width: '20px', height: '20px', position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <Image
        src="/images/google-calendar-icon.svg"
        alt="Google Calendar"
        width={20}
        height={20}
        style={{ objectFit: 'contain' }}
        onError={() => setImageError(true)}
        unoptimized
      />
    </div>
  );
}

interface BookingPreviewModalProps {
  event: EventCard | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting?: boolean;
}

export function BookingPreviewModal({ event, open, onClose, onConfirm, isSubmitting = false }: BookingPreviewModalProps) {
  const { formattedTime, duration } = useMemo(() => {
    if (!event?.startTime) return { formattedTime: "", duration: "" };
    
    try {
      const start = new Date(event.startTime);
      const end = event.endTime ? new Date(event.endTime) : null;
      
      const date = start.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      const startTime = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      const endTime = end ? end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";
      const timeRange = endTime ? `${date} ${startTime} - ${endTime}` : `${date} ${startTime}`;
      
      let durationText = "";
      if (end) {
        const diffMs = end.getTime() - start.getTime();
        const diffHours = Math.round(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.round(diffMs / (1000 * 60));
        if (diffHours >= 1) {
          durationText = diffHours === 1 ? "1 hour" : `${diffHours} hours`;
        } else {
          durationText = diffMinutes === 1 ? "1 minute" : `${diffMinutes} minutes`;
        }
      }
      
      return { formattedTime: timeRange, duration: durationText || "—" };
    } catch {
      return { formattedTime: event.startTime, duration: "" };
    }
  }, [event?.startTime, event?.endTime]);

  const typeLabel = useMemo(() => {
    if (!event?.type) return "—";
    const raw = event.type.toLowerCase().replace(/_/g, " ");
    if (raw === "coach") return "Coach";
    if (raw === "webinar") return "Webinar";
    if (raw === "group coaching") return "Group Coaching";
    return "Session";
  }, [event?.type]);

  const handleAddToCalendar = () => {
    if (!event?.startTime || !event?.endTime) return;
    
    try {
      const start = new Date(event.startTime);
      const end = new Date(event.endTime);
      
      // Format dates for Google Calendar (YYYYMMDDTHHMMSS)
      const formatDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      };
      
      const startFormatted = formatDate(start);
      const endFormatted = formatDate(end);
      
      const title = encodeURIComponent(event.title || "Event");
      const description = encodeURIComponent(event.description || "");
      const location = encodeURIComponent("");
      
      const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startFormatted}/${endFormatted}&details=${description}&location=${location}`;
      
      window.open(googleCalendarUrl, "_blank");
    } catch (error) {
      console.error("Error adding to calendar:", error);
    }
  };

  if (!event) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl" showCloseButton={false}>
        <DialogHeader className="gap-0">
          <DialogTitle className="text-xl font-bold text-gray-900">Confirmation</DialogTitle>
          <DialogDescription className="text-sm text-gray-700">
            You're about to book a seat for the following event.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Event Title and Coach */}
          <div>
            <h3 className="text-lg font-bold text-gray-900">{event.title}</h3>
            <p className="text-sm text-gray-700">With {event.instructor}</p>
          </div>

          {/* Event Details */}
          <div className="space-y-4">
            <div>
              <div className="text-sm text-black font-medium">Time</div>
              <div className="text-sm text-gray-600">{formattedTime}</div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-black font-medium">Type of Session</div>
                <div className="text-sm text-gray-600">{typeLabel}</div>
              </div>
              <div>
                <div className="text-sm text-black font-medium">Duration</div>
                <div className="text-sm text-gray-600">{duration}</div>
              </div>
            </div>
          </div>

          {/* Add to Calendar Button */}
          <Button
            variant="outline"
            className="w-auto justify-center border-gray-300"
            onClick={handleAddToCalendar}
          >
            <GoogleCalendarIcon className="w-5 h-5" />
            Add to calendar
          </Button>

          {/* Payment Notice */}
          <div className="bg-gray-100 rounded-lg p-4">
            <div className="flex gap-3 items-center">
              <Lightbulb className="w-5 h-5 text-gray-700 shrink-0" />
              <div className="text-sm font-semibold text-gray-900">Payment Notice</div>
            </div>
            <p className="text-sm text-gray-700 mt-1">
              Once you select Confirm you will be redirected to payment processing. Please have your Coaching Voucher or Credit Card available to complete the scheduling process.
            </p>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-[#155BE9] hover:bg-[#0F49BC] text-white" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? "Processing…" : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

