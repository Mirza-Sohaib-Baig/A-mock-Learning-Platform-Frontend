"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface CollaborateModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courseTitle?: string;
}

export function CollaborateModal({
  open,
  onOpenChange,
  courseTitle = "Python Data Analysis",
}: CollaborateModalProps) {
  const [email, setEmail] = useState("");

  const handleCopyLink = () => {
    // Copy current page URL to clipboard
    navigator.clipboard.writeText(window.location.href);
    // You could add a toast notification here
  };

  const handleDone = () => {
    // Handle adding collaborator with email
    console.log("Adding collaborator:", email);
    setEmail("");
    onOpenChange(false);
  };

  const handleCancel = () => {
    setEmail("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[505px] p-0 bg-white border border-[#E4E4E4] rounded-[10px] max-w-none"
        showCloseButton={false}
      >
        <div className="p-[24px] pb-[20px] flex flex-col">
          {/* Header */}
          <div className="mb-[28px]">
            <h1 className="text-[16px] font-semibold leading-[21px] text-black">
              Collaborate "{courseTitle}"
            </h1>
          </div>

          {/* Email Input Section */}
          <div className="mb-[24px]">
            <div className="mb-[8px]">
              <label className="text-[14px] font-medium text-[#333333]">
                Email
              </label>
            </div>
            <div className="relative">
              <Input
                type="email"
                placeholder="Enter Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-[338px] h-[37px] rounded-[5.732px] border border-[#E4E4E4] bg-white px-[20px] py-[8px] text-[14px] font-normal placeholder:text-[#9F9F9F] focus:border-[#E4E4E4] focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>
          </div>

          {/* Collaborators Section */}
          <div className="mb-[20px]">
            <h3 className="text-[14px] font-medium text-[#333333] mb-[12px]">
              Collaborators in action
            </h3>

            {/* Collaborator Item */}
            <div className="flex items-center justify-between w-[444px]">
              <div className="flex items-center gap-[10px]">
                <Avatar className="w-[31px] h-[31px]">
                  <AvatarImage src="/placeholder-avatar.jpg" />
                  <AvatarFallback className="bg-[#D9D9D9] text-[12px] font-medium text-black">
                    E
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-[12px] font-medium text-[#333333]">
                    Eric
                  </div>
                  <div className="text-[11px] font-medium text-[#666666]">
                    eric.will@gmail.com
                  </div>
                </div>
              </div>
              <div className="text-[13px] font-medium text-[#C1C1C1]">
                Collaborator
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between">
            {/* Copy Link Button */}
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-[8px] text-[13.76px] font-medium text-[#333333] hover:text-[#0C5FED] transition-colors"
            >
              <Link2 className="w-[18px] h-[18px] rotate-45" />
              Copy Link
            </button>

            {/* Action Buttons */}
            <div className="flex items-center gap-[8px]">
              <Button
                variant="outline"
                onClick={handleCancel}
              >
                Cancel
              </Button>
              <Button
                onClick={handleDone}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
