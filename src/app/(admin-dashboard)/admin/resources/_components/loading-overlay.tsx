"use client";

import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  message?: string;
  isVisible: boolean;
}

export function LoadingOverlay({ message = "Loading...", isVisible }: LoadingOverlayProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-10 h-10 rounded-full border-3 border-gray-300"></div>
          <div className="absolute inset-0 w-10 h-10 rounded-full border-3 border-blue-600 border-t-transparent animate-spin"></div>
        </div>
        <p className="text-gray-700 font-medium text-sm">{message}</p>
      </div>
    </div>
  );
} 