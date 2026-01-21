"use client";

import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { useEvent } from "@/hooks/use-events";
import { BookingPreviewModal } from "../_components/booking-preview-modal";
import { registerUserForEvent } from "@/services/events-api";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { CircleChevronLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

export default function EventDetailsPage() {
    const params = useParams<{ eventId: string }>();
    const router = useRouter();
    const eventId = params?.eventId as string;
    const { data: event, isLoading, error, refetch } = useEvent(eventId);
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
    const fallbackPriceId = process.env.NEXT_PUBLIC_STRIPE_FALLBACK_PRICE_ID ?? "price_1SQssLLv5NejGO8GwjMIrVyv";
    const fallbackSuccessUrl = process.env.NEXT_PUBLIC_STRIPE_SUCCESS_URL;
    const fallbackCancelUrl = process.env.NEXT_PUBLIC_STRIPE_CANCEL_URL;
    const { whoamiUser } = useAuth();
    const { selectedRoleId } = useSidebar();
    const canRegister = hasWhoamiPermission(whoamiUser, "Events", "Event", "Register", selectedRoleId);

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

    const eventFormat = (() => {
        const source = (event as any)?.format ?? "Online";
        const raw = typeof source === "string" ? source.trim() : String(source ?? "").trim();
        if (!raw) return "Online";
        const normalized = raw.toLowerCase().replace(/[_-]+/g, " ");
        if (normalized === "online" || normalized === "virtual") return "Online";
        if (normalized === "in person" || normalized === "inperson" || normalized === "on site" || normalized === "onsite") return "In Person";
        if (normalized === "hybrid") return "Hybrid";
        return raw.charAt(0).toUpperCase() + raw.slice(1);
    })();
    const { date, timeRange } = formatDateRange(event?.startTime, event?.endTime);

    // Check registration status - same logic as event card
    const isRegistered = event?.isRegistered === true ||
        event?.registrationStatus === 'registered' ||
        event?.registrationStatus === 'attended' ||
        event?.registrationStatus === 'waitlisted';

    const handleConfirm = async () => {
        if (!event) return;

        // TEMPORARILY BYPASSING STRIPE CHECKOUT - Direct registration
        setIsProcessingCheckout(true);

        try {
            // Directly register user for the event
            await registerUserForEvent(event.id);
            
            // Invalidate queries to refresh the event data
            await queryClient.invalidateQueries({ queryKey: ["events"] });
            await queryClient.invalidateQueries({ queryKey: ["event", event.id] });

            setIsModalOpen(false);
            
            // Show success message
            toast.success("Successfully registered for the event!", {
                description: "You have been registered for this event.",
                duration: 4000,
            });
        } catch (error: any) {
            console.error("Registration error:", error);
            toast.error("Registration failed", {
                description: error?.message || "Failed to register for event. Please try again.",
                duration: 5000,
            });
            setIsProcessingCheckout(false);
        }

        /* STRIPE CHECKOUT CODE - TEMPORARILY COMMENTED OUT
        const priceId = (event as any)?.stripePriceId || fallbackPriceId;
        if (!priceId) {
            alert("Stripe price not configured. Please try again later.");
            return;
        }

        setIsProcessingCheckout(true);

        try {
            if (typeof window === "undefined") {
                throw new Error("Window is undefined");
            }

            const buildUrl = (base: string | undefined, paymentStatus: "success" | "cancelled", eventIdParam?: string) => {
                const origin = window.location.origin;
                const url = base
                    ? (base.startsWith("http") ? new URL(base) : new URL(base, origin))
                    : new URL(`${origin}/events`);
                url.searchParams.set("payment", paymentStatus);
                if (eventIdParam) {
                    url.searchParams.set("eventId", eventIdParam);
                }
                return url.toString();
            };

            const successUrl = buildUrl(fallbackSuccessUrl, "success", event.id);
            const cancelUrl = buildUrl(fallbackCancelUrl, "cancelled");

            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    priceId,
                    eventId: event.id,
                    successUrl,
                    cancelUrl,
                }),
            });

            if (!response.ok) {
                console.error("Failed to create Stripe checkout session", response.status, await response.text());
                throw new Error("Unable to initiate checkout session.");
            }

            const { sessionUrl } = await response.json();

            if (!sessionUrl) {
                throw new Error("Checkout session response missing URL.");
            }

            setIsModalOpen(false);
            window.location.href = sessionUrl;
        } catch (error: any) {
            console.error("Checkout error:", error);
            alert(error?.message || "Failed to initiate payment. Please try again.");
            setIsProcessingCheckout(false);
        }
        */
    };

    const handleClose = () => {
        setIsModalOpen(false);
        setIsProcessingCheckout(false);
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
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push("/events")}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <CircleChevronLeft className="h-4 w-4" />
                    </Button>
                    <HeaderTitle>Events and Sessions</HeaderTitle>
                </div>
            </Header>


            <div className="p-6 max-w-4xl">
                <h1 className="text-2xl font-semibold text-[#333333]">Event Details</h1>
                <div className=" my-4 relative w-full h-80 md:h-96 rounded-lg overflow-hidden border border-gray-200 bg-gray-100">
                    {event.imageUrl && event.imageUrl.includes("blob.core.windows.net") ? (
                        // Use regular img tag for Azure Blob Storage to avoid 409 errors
                        <img
                            src={event.imageUrl}
                            alt={event.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <Image
                            src={event.imageUrl || "/images/placeholder-course.svg"}
                            alt={event.title}
                            fill
                            className="object-cover"
                            priority
                        />
                    )}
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

                            {/* Access Type */}
                            {event?.accessType && (
                                <div className="mt-3 text-sm">
                                    <div className="text-xs text-gray-500">Access Type</div>
                                    <div className="font-medium text-gray-900 capitalize">
                                        {event.accessType}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <div className="text-sm text-gray-900 font-medium">Date & Time</div>
                            <div className="text-xs text-gray-500">{date} {timeRange}</div>

                            <div className="mt-3 text-sm">
                                <div className="font-medium">{eventFormat}</div>
                                <div className="text-xs text-gray-500">Link provided upon booking</div>
                            </div>

                            {/* Price and Currency */}
                            {(event as any)?.price != null && (
                                <div className="mt-3 text-sm">
                                    <div className="text-xs text-gray-500">Price</div>
                                    <div className="font-medium text-gray-900">
                                        {(() => {
                                            const price = (event as any)?.price;
                                            const currency = (event as any)?.currency || "USD";
                                            const currencySymbol = currency === "USD" ? "$" : currency === "EUR" ? "€" : currency === "GBP" ? "£" : currency;
                                            return `${currencySymbol}${price?.toFixed(2)}`;
                                        })()}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex items-center gap-3">
                    {canRegister && (
                        <Button
                            size="default"
                            className="h-10 px-5 text-sm bg-[#155BE9] hover:bg-[#0F49BC] text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={isRegistered}
                            onClick={() => !isRegistered && setIsModalOpen(true)}
                        >
                            {isRegistered ? "Registered" : "Register Now"}
                        </Button>
                    )}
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
                isSubmitting={isProcessingCheckout}
            />
        </>
    );
}


