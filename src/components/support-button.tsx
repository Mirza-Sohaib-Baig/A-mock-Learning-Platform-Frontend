"use client";

import { useState } from "react";
import { Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SupportModal } from "./support-modal";

export function SupportButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white rounded-lg px-3 py-2 h-auto flex items-center gap-2"
      >
        <Headphones className="h-6 w-6" />
        <span className="text-md font-large">Support</span>
      </Button>
      <SupportModal open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}

