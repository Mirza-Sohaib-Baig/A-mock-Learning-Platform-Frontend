"use client";

import { useUploadResume } from "@/hooks/use-profile";
import { forwardRef, useImperativeHandle, useRef } from "react";
import { toast } from "sonner";

interface FileUploadInputsProps {
  onResumeUpload: () => void;
}

export interface FileUploadInputsRef {
  openFileDialog: () => void;
}

export const FileUploadInputs = forwardRef<
  FileUploadInputsRef,
  FileUploadInputsProps
>(({ onResumeUpload }, ref) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadResume = useUploadResume();

  useImperativeHandle(ref, () => ({
    openFileDialog: () => {
      fileInputRef.current?.click();
    },
  }));

  const onFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "application/rtf",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error(
        "Please select a valid file type (PDF, DOC, DOCX, TXT, or RTF)"
      );
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    try {
      await uploadResume.mutateAsync({
        file,
        title: "Resume",
        description: "Uploaded resume",
      });

      toast.success("Resume uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload resume. Please try again.");
    }

    // Reset file input
    event.target.value = "";
  };

  return (
    <>
      {/* Hidden file input for resume upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.rtf"
        onChange={onFileSelect}
        className="hidden"
      />
    </>
  );
});

FileUploadInputs.displayName = "FileUploadInputs";
