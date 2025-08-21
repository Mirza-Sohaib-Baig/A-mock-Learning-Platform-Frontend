"use client";

import { Button } from "@/components/ui/button";
import { CirclePlus, Pencil } from "lucide-react";
import { useState } from "react";
import { AddEmploymentModal } from "./add-employment-modal";

const employmentHistory = [
  {
    title: "UI/UX Designer at Product Hub",
    type: "Full Time - Remote",
    duration: "From Jan 2023 - Present (11 Months)",
    location: "San Fransisco, USA",
    salary: "$6,500",
  },
  {
    title: "UI/UX Designer at Product Hub",
    type: "Full Time - Remote",
    duration: "From Jan 2023 - Present (11 Months)",
    location: "San Fransisco, USA",
    salary: "$6,500",
  },
];

export function EmploymentHistory() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddEmployment = () => {
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Employment History
        </h3>
        <Button variant="ghost" size="sm">
          <Pencil className="size-3" />
          Edit
        </Button>
      </div>

      {/* Employment Content */}
      <div className="border border-input rounded-lg bg-card p-3">
        {/* Employment Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Employment Cards */}
          {employmentHistory.map((job, index) => (
            <div
              key={index}
              className="border border-input rounded-lg bg-accent p-5"
            >
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-black dark:text-white leading-[14px]">
                  {job.title}
                </h4>

                <p className="text-xs font-medium text-[#989898] dark:text-gray-400">
                  {job.type}
                </p>

                <div className="text-xs font-medium text-[#989898] dark:text-gray-400 space-y-1">
                  <p>{job.duration}</p>
                  <p>Location: {job.location}</p>
                  <p>Salary: {job.salary}</p>
                </div>

                <a
                  href="#"
                  className="text-xs font-medium text-[#155BE9] underline hover:text-[#0d4bc4]"
                >
                  See Detail
                </a>
              </div>
            </div>
          ))}

          {/* Add Employment History Button - Last item in grid */}
          <Button
            variant="outline"
            className="border-2 border-dashed border-input bg-card p-6 h-auto flex-col gap-2 text-black hover:bg-accent"
            onClick={handleAddEmployment}
          >
            <CirclePlus className="size-5 text-primary" />
            <span className="text-xs font-semibold">
              Add Employment History
            </span>
          </Button>
        </div>
      </div>

      {/* Add Employment Modal */}
      <AddEmploymentModal open={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  );
}
