"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function TeachingSchedule() {
  const scheduleItems = [
    {
      time: "08:30",
      title: "User Experience Designer",
      location: "Online - Zoom Meeting",
      timeColor: "bg-purple-100 text-purple-700",
    },
    {
      time: "09:00",
      title: "User Interface Design",
      location: "Online - Zoom Meeting",
      timeColor: "bg-yellow-100 text-yellow-700",
    },
    {
      time: "09:00",
      title: "User Interface Design",
      location: "Online - Zoom Meeting",
      timeColor: "bg-yellow-100 text-yellow-700",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-foreground">
            Teaching Scheduled
          </CardTitle>
          <a
            href="#"
            className="text-muted-foreground text-sm font-medium hover:underline"
          >
            View All
          </a>
        </div>
      </CardHeader>
      <CardContent>
        {/* Calendar Navigation */}
        <div className="flex items-center justify-between mb-4">
          <button className="p-1 hover:bg-gray-100 rounded">
            <ChevronLeft className="w-4 h-4 text-gray-600" />
          </button>
          <span className="font-semibold text-foreground">May 2025</span>
          <button className="p-1 hover:bg-gray-100 rounded">
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Date Row */}
        <div className="flex justify-between mb-4">
          {["20 Sat", "21 Sun", "22 Mon", "23 Tue", "24 Wed"].map(
            (date, index) => (
              <div
                key={date}
                className={`text-center text-sm ${
                  index === 2
                    ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg px-2 py-1 font-semibold"
                    : "text-muted-foreground"
                }`}
              >
                <div className="font-semibold">{date.split(" ")[0]}</div>
                <div className="text-xs">{date.split(" ")[1]}</div>
              </div>
            )
          )}
        </div>

        {/* Scheduled Meetings */}
        <div className="space-y-3">
          {scheduleItems.map((item, index) => (
            <div key={index} className="flex items-start gap-3">
              {/* Time Block */}
              <div
                className={`px-3 py-1 rounded-lg text-sm font-semibold ${item.timeColor}`}
              >
                {item.time}
              </div>

              {/* Session Details */}
              <div className="flex-1">
                <div className="text-sm font-semibold text-foreground mb-1">
                  {item.title}
                </div>
                <div className="text-xs text-muted-foreground">
                  {item.location}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
