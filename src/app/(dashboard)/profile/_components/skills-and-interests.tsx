"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Pencil, X } from "lucide-react";
import { KeyboardEvent, useState } from "react";

const initialSkills = [
  "Design System",
  "User-centered design",
  "Portfolio development",
  "Project management",
  "Communication",
  "Management",
  "Teamwork",
];

export function SkillsAndInterests() {
  const [isEditing, setIsEditing] = useState(false);
  const [skills, setSkills] = useState(initialSkills);
  const [editingSkills, setEditingSkills] = useState([...initialSkills]);
  const [newSkillInput, setNewSkillInput] = useState("");

  const handleEdit = () => {
    setEditingSkills([...skills]);
    setNewSkillInput("");
    setIsEditing(true);
  };

  const handleSave = () => {
    setSkills([...editingSkills]);
    setIsEditing(false);
    setNewSkillInput("");
  };

  const handleCancel = () => {
    setEditingSkills([...skills]);
    setIsEditing(false);
    setNewSkillInput("");
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && newSkillInput.trim()) {
      e.preventDefault();
      const trimmedSkill = newSkillInput.trim();
      if (!editingSkills.includes(trimmedSkill)) {
        setEditingSkills([...editingSkills, trimmedSkill]);
      }
      setNewSkillInput("");
    }
  };

  const removeSkill = (indexToRemove: number) => {
    setEditingSkills(
      editingSkills.filter((_, index) => index !== indexToRemove)
    );
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Skills & Interest
        </h3>
        {!isEditing ? (
          <Button variant="ghost" size="sm" onClick={handleEdit}>
            <Pencil className="size-3" />
            Edit
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-green-600"
              onClick={handleSave}
            >
              <Check className="size-3" />
              Save
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600"
              onClick={handleCancel}
            >
              <X className="size-3" />
              Cancel
            </Button>
          </div>
        )}
      </div>

      {/* Skills Content */}
      <div className="border rounded-lg bg-card p-5">
        <div className="flex flex-wrap gap-2.5">
          {/* Display Skills */}
          {(isEditing ? editingSkills : skills).map((skill, index) => (
            <Badge
              key={index}
              variant="outline"
              className={`px-2.5 py-1 text-xs font-medium text-muted-foreground border-input bg-tertiary ${
                isEditing
                  ? "hover:bg-red-50 dark:hover:bg-red-900 cursor-pointer"
                  : "hover:bg-gray-50 dark:hover:bg-gray-600"
              }`}
              onClick={isEditing ? () => removeSkill(index) : undefined}
              title={isEditing ? "Click to remove" : undefined}
            >
              {skill}
              {isEditing && <X className="size-3 ml-1 text-red-500" />}
            </Badge>
          ))}

          {/* Input Field for Adding New Skills (only in edit mode) */}
          {isEditing && (
            <Input
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type skill and press Enter..."
              className="flex-1 min-w-40 text-xs border-input bg-tertiary px-2.5 py-1"
              autoFocus
            />
          )}
        </div>

        {/* Instructions for edit mode */}
        {isEditing && (
          <p className="text-xs text-[#999] dark:text-gray-400 mt-3">
            Type a skill and press Enter to add. Click on existing skills to
            remove them.
          </p>
        )}
      </div>
    </div>
  );
}
