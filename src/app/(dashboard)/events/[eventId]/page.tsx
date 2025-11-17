"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { useEvent } from "@/hooks/use-events";
import { createStripeCheckoutSession } from "@/services/events-api";
import { BookingPreviewModal } from "../_components/booking-preview-modal";
import { useState } from "react";

export default function EventDetailsPage() {
    const params = useParams<{ eventId: string }>();
    const eventId = params?.eventId as string;
    const { data: event, isLoading, error, refetch } = useEvent(eventId);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const formatDateRange = (startISO?: string, endISO?: string) => {
        try {
            if (!startISO) return { date: "", timeRange: "" };
            const start = new Date(startISO);
            const end = endISO ? new Date(endISO) : undefined;
            const date = start.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
            const startTime = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
            const endTime = end ? end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "";
            return { date, timeRange: endTime ? `${startTime} - ${endTime}` : startTime };
        } catch {
            return { date: startISO || "", timeRange: "" };
        }
    };

  const seatsRemaining = (() => {
    return event?.seatsRemaining ?? (event as any)?.seatsRemaining ?? event?.capacity ?? (event as any)?.capacity ?? undefined;
  })();

    const eventFormat = (event as any)?.format || "Online";
    const { date, timeRange } = formatDateRange(event?.startTime, event?.endTime);
    
    // Check registration status - same logic as event card
    const isRegistered = event?.isRegistered === true || 
        event?.registrationStatus === 'registered' || 
        event?.registrationStatus === 'attended' || 
        event?.registrationStatus === 'waitlisted';
    
    const handleConfirm = async () => {
        if (!event) return;
        
        // TODO: Uncomment when backend checkout endpoint is ready
        // try {
        //     setIsModalOpen(false);
        //     const checkoutUrl = await createStripeCheckoutSession(event.id);
        //     // Redirect to Stripe Checkout
        //     window.location.href = checkoutUrl;
        // } catch (error) {
        //     console.error("Failed to create Stripe checkout session:", error);
        //     alert("Failed to initiate payment. Please try again.");
        //     setIsModalOpen(false);
        // }
        
        // Temporary: Show coming soon message
        setIsModalOpen(false);
    };

    const handleClose = () => {
        setIsModalOpen(false);
    };

    if (isLoading) {
        return (
            <>
                <Header><HeaderTitle>Events and Sessions</HeaderTitle></Header>
                <div className="p-6">Loading…</div>
            </>
        );
    }

    if (error || !event) {
        return (
            <>
                <Header><HeaderTitle>Events and Sessions</HeaderTitle></Header>
                <div className="p-6">
                    <div className="mb-4 text-sm text-gray-500">Failed to load event.</div>
                    <Button onClick={() => refetch()}>Try Again</Button>
                </div>
            </>
        );
    }

    return (
        <>
            <Header>
                <HeaderTitle>Events and Sessions</HeaderTitle>
            </Header>

            
            <div className="p-6 max-w-4xl">
            <h1 className="text-2xl font-semibold text-[#333333]">Event Details</h1>
                <div className=" my-4 relative w-full h-80 md:h-96 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
          <Image
            src={event.imageUrl || "/images/placeholder-course.svg"}
                        alt={event.title}
                        fill
                        className="object-cover"
                        priority
                    />
                </div>

        <h1 className="mt-4 text-2xl font-semibold text-[#333333]">{event.title}</h1>

                <div className="mt-3 rounded-lg border border-gray-200 bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5">
                        <div className="space-y-2">
                            <div className="text-sm text-gray-900 font-medium">{event.instructor}</div>
                            <div className="text-xs text-gray-500 capitalize">Lead</div>

              <div className="mt-3 text-sm">
                {typeof seatsRemaining === "number" && (
                  <div className="text-[#155BE9] font-semibold">{seatsRemaining} Seats Remaining</div>
                )}
                <div className="text-xs text-[#333333] mt-1">Limited Capacity</div>
              </div>
                        </div>

                        <div className="space-y-2">
              <div className="text-sm text-gray-900 font-medium">Date & Time</div>
              <div className="text-xs text-gray-500">{date} {timeRange}</div>

                            <div className="mt-3 text-sm">
                                <div className="font-medium">{eventFormat}</div>
                                <div className="text-xs text-gray-500">Link provided upon booking</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex items-center gap-3">
                    <Button 
                        size="default" 
                        className="h-10 px-5 text-sm bg-[#155BE9] hover:bg-[#0F49BC] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isRegistered}
                        onClick={() => !isRegistered && setIsModalOpen(true)}
                    >
                        {isRegistered ? "Registered" : "Book Now"}
                    </Button>
                    <Button
                        size="default"
                        className="h-10 px-5 text-sm"
                        variant="outline"
                        onClick={() => {
                            if (typeof navigator !== "undefined" && (navigator as any).share) {
                                (navigator as any).share({ title: event.title, url: window.location.href }).catch(() => { });
                            } else {
                                navigator.clipboard?.writeText(window.location.href);
                            }
                        }}
                    >
                        Share
                    </Button>
                </div>
            </div>
            <BookingPreviewModal
                event={event || null}
                open={isModalOpen}
                onClose={handleClose}
                onConfirm={handleConfirm}
            />
        </>
    );
}


