"use client";

import { useFocusMode } from "@/app/course-content/_contexts/focus-mode-context";
import { Button } from "@/components/ui/button";
import { Focus, LogOut } from "lucide-react";

export function FocusModeButton() {
  const { isFocusMode, setIsFocusMode } = useFocusMode();

  if (!isFocusMode) {
    return (
      <Button
        onClick={() => setIsFocusMode(true)}
        className="bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white px-6 py-3 rounded-xl flex items-center gap-3 hover:opacity-90 transition-opacity font-medium text-sm shadow-lg"
      >
        <Focus className="w-5 h-5" />
        Focus Mode
      </Button>
    );
  }

  return (
    <Button
      onClick={() => setIsFocusMode(false)}
      className="bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white px-6 py-3 rounded-xl flex items-center gap-3 hover:opacity-90 transition-opacity font-medium text-sm shadow-lg"
    >
      <LogOut className="w-5 h-5" />
      Exit Focus
    </Button>
  );
}
