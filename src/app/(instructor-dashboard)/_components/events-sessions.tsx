"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, MessageCircle } from "lucide-react";

export function EventsSessions() {
  const events = [
    {
      id: 1,
      title: "AWS Certification - Associate",
      date: "15 Sept, 10:00 AM - 12:00 PM",
      duration: "2H",
    },
    {
      id: 2,
      title: "Career Counseling Session",
      date: "15 Sept, 09:00 AM - 10:00 AM",
      duration: "1H",
    },
    {
      id: 3,
      title: "Career Growth Workshop",
      date: "15 Sept, 09:00 AM - 1:00 PM",
      duration: "3H",
    },
  ];

  return (
    <div className="relative">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Events & Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex items-center gap-3 p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
              >
                {/* Duration Indicator */}
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">
                    {event.duration}
                  </span>
                </div>

                {/* Event Details */}
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground text-sm mb-1">
                    {event.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {event.date}
                  </div>
                </div>

                {/* Navigation Arrow */}
                <div className="flex-shrink-0">
                  <ChevronRight className="w-4 h-4 text-blue-600" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Floating Chatbot Icon */}
      <div className="absolute -bottom-4 -right-4 w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow cursor-pointer">
        <MessageCircle className="w-6 h-6 text-white" />
      </div>
    </div>
  );
}
