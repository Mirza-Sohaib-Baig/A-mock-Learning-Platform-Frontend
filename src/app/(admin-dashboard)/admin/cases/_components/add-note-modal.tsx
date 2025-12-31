"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAddNote } from "@/hooks/use-cases";

interface AddNoteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
}

export function AddNoteModal({ open, onOpenChange, caseId }: AddNoteModalProps) {
  const [note, setNote] = useState("");
  const addNoteMutation = useAddNote();

  const handleSubmit = async () => {
    if (!note.trim() || note.length > 250) return;

    try {
      await addNoteMutation.mutateAsync({
        caseId,
        data: {
          content: note.trim(),
        },
      });
      setNote("");
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleCancel = () => {
    setNote("");
    onOpenChange(false);
  };

  const characterCount = note.length;
  const maxLength = 250;
  const isDisabled = !note.trim() || characterCount > maxLength || addNoteMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Note</DialogTitle>
          <DialogDescription>
            Write a short note to help track this case and future updates.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Textarea
              placeholder="Type your note here..."
              value={note}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= maxLength) {
                  setNote(value);
                }
              }}
              className="min-h-[120px] resize-none pr-16"
              maxLength={maxLength}
            />
            <div className="absolute bottom-3 right-3 text-xs text-gray-500 dark:text-gray-400">
              {characterCount}/{maxLength}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={addNoteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isDisabled}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {addNoteMutation.isPending ? "Adding..." : "Done"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

