"use client";

import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";

export function FloatingChatBot() {
  const handleChatClick = () => {
    console.log("Chat bot clicked");
    // Implement chat bot functionality
  };

  return (
    <Button
      onClick={handleChatClick}
      className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-200 z-50"
      size="icon"
    >
      <MessageCircle className="h-6 w-6 text-white" />
      <span className="sr-only">Open chat</span>
    </Button>
  );
}
