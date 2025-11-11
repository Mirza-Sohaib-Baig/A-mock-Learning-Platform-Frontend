"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { type EventCard } from "@/services/events-api";
import { CheckCircle2 } from "lucide-react";
import { useMemo, useState } from "react";
import Image from "next/image";

interface ScheduledConfirmationModalProps {
  event: EventCard | null;
  open: boolean;
  onClose: () => void;
}

export default function ScheduledConfirmationModal({ event, open, onClose }: ScheduledConfirmationModalProps) {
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

      const formatDate = (date: Date) => date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

      const title = encodeURIComponent(event.title || "Event");
      const description = encodeURIComponent(event.description || "");
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${formatDate(start)}/${formatDate(end)}&details=${description}`;

      window.open(url, "_blank");
    } catch (error) {
      console.error("Error adding to calendar:", error);
    }
  };
  const formatLabel = getFormatLabel((event as any)?.format);

  if (!event) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md px-6 pb-6" showCloseButton={false}>
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
          </div>
          <DialogTitle className="text-lg font-semibold text-gray-900">Session has Been Scheduled.</DialogTitle>
        </div>

        <div className="space-y-4 text-sm">
          <div>
            <div className="text-base font-semibold text-gray-900">{event.title}</div>
            {event.instructor ? (
              <div className="text-xs text-gray-500 mt-1">With {event.instructor}</div>
            ) : null}
          </div>

          <div>
            <div className="font-medium text-gray-900">Type of Coaching</div>
            <div className="mt-1 text-gray-600 capitalize">{typeLabel}</div>
          </div>

          <div>
            <div className="font-medium text-gray-900">Time</div>
            <div className="mt-1 text-gray-600">{formattedTime}</div>
          </div>

          <div>
            <div className="font-medium text-gray-900">Venue</div>
            <div className="mt-1 text-gray-600">{formatLabel}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <Button
            variant="outline"
            className="w-40 justify-start gap-2 border-gray-300"
            onClick={handleAddToCalendar}
          >
            <GoogleCalendarIcon className="h-5 w-5" />
            Add to calendar
          </Button>

          <DialogFooter className="p-0">
            <Button className="bg-[#155BE9] hover:bg-[#0F49BC] text-white" onClick={onClose}>
              Done
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function GoogleCalendarIcon({ className }: { className?: string }) {
  const [imageError, setImageError] = useState(false);

  if (imageError) {
    return (
      <svg className={className} viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="7" width="16" height="13" rx="1.5" fill="#4285F4" />
        <rect x="4" y="7" width="16" height="5" rx="1.5" fill="#4285F4" />
        <rect x="4" y="7" width="16" height="1.8" fill="#EA4335" />
        <rect x="4" y="8.8" width="16" height="1.6" fill="#FBBC04" />
        <rect x="4" y="10.4" width="16" height="1.6" fill="#34A853" />
        <path d="M8 5.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5V7H8V5.5z" fill="#5F6368" />
        <path d="M15 5.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5V7H15V5.5z" fill="#5F6368" />
        <text x="12" y="19.5" textAnchor="middle" fontSize="11" fill="white" fontWeight="500" fontFamily="'Google Sans', Roboto, Arial, sans-serif">31</text>
      </svg>
    );
  }

  return (
    <div className={className} style={{ width: "20px", height: "20px", position: "relative", display: "inline-flex" }}>
      <Image
        src="/images/google-calendar-icon.svg"
        alt="Google Calendar"
        fill
        style={{ objectFit: "contain" }}
        onError={() => setImageError(true)}
        sizes="20px"
      />
    </div>
  );
}

function getFormatLabel(format: unknown): string {
  if (!format) return "—";
  const raw = String(format).trim();
  if (!raw) return "—";

  const normalized = raw.toLowerCase().replace(/[_-]+/g, " ");
  if (normalized === "virtual" || normalized === "online") {
    return "Online";
  }
  if (normalized === "in person" || normalized === "on site" || normalized === "onsite") {
    return "In Person";
  }
  if (normalized === "hybrid") {
    return "Hybrid";
  }

  return raw;
}


