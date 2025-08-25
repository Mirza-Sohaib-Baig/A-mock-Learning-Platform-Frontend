"use client";

import { LinkedinIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateEmployment } from "@/hooks/use-profile";
import { CreateEmploymentRequest } from "@/types/profile";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface AddEmploymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddEmploymentModal({
  open,
  onOpenChange,
}: AddEmploymentModalProps) {
  const [formData, setFormData] = useState<CreateEmploymentRequest>({
    jobTitle: "",
    companyName: "",
    employmentType: "",
    workMode: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    location: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const createEmployment = useCreateEmployment();

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setFormData({
        jobTitle: "",
        companyName: "",
        employmentType: "",
        workMode: "",
        startDate: "",
        endDate: "",
        isCurrent: false,
        location: "",
      });
      setErrors({});
    }
  }, [open]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }

    // If user checks "isCurrent", clear end date
    if (field === "isCurrent" && value === true) {
      setFormData((prev) => ({ ...prev, endDate: "" }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.jobTitle.trim()) {
      newErrors.jobTitle = "Job title is required";
    }

    if (!formData.companyName.trim()) {
      newErrors.companyName = "Company name is required";
    }

    if (!formData.employmentType) {
      newErrors.employmentType = "Employment type is required";
    }

    if (!formData.workMode) {
      newErrors.workMode = "Work mode is required";
    }

    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    }

    if (!formData.isCurrent && !formData.endDate) {
      newErrors.endDate = "End date is required for past positions";
    }

    if (formData.startDate && formData.endDate && !formData.isCurrent) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);

      if (endDate <= startDate) {
        newErrors.endDate = "End date must be after start date";
      }
    }

    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await createEmployment.mutateAsync(formData);
      toast.success("Employment history added successfully!");
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to add employment history. Please try again.");
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg lg:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-black dark:text-white">
            Add employment history
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Quick Add Buttons */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" className="flex-1 gap-2">
              <LinkedinIcon className="w-4 h-4" />
              Add from LinkedIn
            </Button>
            <Button variant="outline" className="flex-1 gap-2">
              <FileText className="w-4 h-4" />
              Add from Resume
            </Button>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Job Title */}
            <div className="space-y-2">
              <Label htmlFor="jobTitle">Job Title *</Label>
              <Input
                id="jobTitle"
                value={formData.jobTitle}
                onChange={(e) => handleInputChange("jobTitle", e.target.value)}
                placeholder="Enter job title"
                className={errors.jobTitle ? "border-red-500" : ""}
              />
              {errors.jobTitle && (
                <p className="text-xs text-red-500">{errors.jobTitle}</p>
              )}
            </div>

            {/* Company Name */}
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) =>
                  handleInputChange("companyName", e.target.value)
                }
                placeholder="Enter company name"
                className={errors.companyName ? "border-red-500" : ""}
              />
              {errors.companyName && (
                <p className="text-xs text-red-500">{errors.companyName}</p>
              )}
            </div>

            {/* Employment Type */}
            <div className="space-y-2">
              <Label htmlFor="employmentType">Employment Type *</Label>
              <Select
                value={formData.employmentType}
                onValueChange={(value) =>
                  handleInputChange("employmentType", value)
                }
              >
                <SelectTrigger
                  className={errors.employmentType ? "border-red-500" : ""}
                >
                  <SelectValue placeholder="Select employment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Full Time">Full Time</SelectItem>
                  <SelectItem value="Part Time">Part Time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Freelance">Freelance</SelectItem>
                  <SelectItem value="Internship">Internship</SelectItem>
                </SelectContent>
              </Select>
              {errors.employmentType && (
                <p className="text-xs text-red-500">{errors.employmentType}</p>
              )}
            </div>

            {/* Work Mode */}
            <div className="space-y-2">
              <Label htmlFor="workMode">Work Mode *</Label>
              <Select
                value={formData.workMode}
                onValueChange={(value) => handleInputChange("workMode", value)}
              >
                <SelectTrigger
                  className={errors.workMode ? "border-red-500" : ""}
                >
                  <SelectValue placeholder="Select work mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Remote">Remote</SelectItem>
                  <SelectItem value="On-site">On-site</SelectItem>
                  <SelectItem value="Hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
              {errors.workMode && (
                <p className="text-xs text-red-500">{errors.workMode}</p>
              )}
            </div>

            {/* Start Date */}
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                value={formData.startDate}
                onChange={(e) => handleInputChange("startDate", e.target.value)}
                className={errors.startDate ? "border-red-500" : ""}
              />
              {errors.startDate && (
                <p className="text-xs text-red-500">{errors.startDate}</p>
              )}
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={formData.endDate}
                onChange={(e) => handleInputChange("endDate", e.target.value)}
                disabled={formData.isCurrent}
                className={errors.endDate ? "border-red-500" : ""}
              />
              {errors.endDate && (
                <p className="text-xs text-red-500">{errors.endDate}</p>
              )}
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location *</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                placeholder="Enter location (e.g., San Francisco, USA)"
                className={errors.location ? "border-red-500" : ""}
              />
              {errors.location && (
                <p className="text-xs text-red-500">{errors.location}</p>
              )}
            </div>

            {/* Current Position Checkbox */}
            <div className="space-y-2 flex items-center space-x-2 pt-6">
              <Checkbox
                id="isCurrent"
                checked={formData.isCurrent}
                onCheckedChange={(checked) =>
                  handleInputChange("isCurrent", checked as boolean)
                }
              />
              <Label htmlFor="isCurrent" className="text-sm font-normal">
                This is my current position
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2 justify-end">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={createEmployment.isPending}>
            {createEmployment.isPending ? "Adding..." : "Add Employment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
