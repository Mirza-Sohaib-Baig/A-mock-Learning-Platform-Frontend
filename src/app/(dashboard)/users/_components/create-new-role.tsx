"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface CreateNewRoleProps {
  children: React.ReactNode;
}

export function CreateNewRole({ children }: CreateNewRoleProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Role</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <p className="text-sm text-gray-600">
            Role creation functionality will be implemented here.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
