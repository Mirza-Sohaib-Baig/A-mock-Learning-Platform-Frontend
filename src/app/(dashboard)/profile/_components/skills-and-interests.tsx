"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Pencil, Check, X } from "lucide-react";
import { useState, KeyboardEvent } from "react";

const initialSkills = [
  "Design System",
  "User-centered design", 
  "Portfolio development",
  "Project management",
  "Communication",
  "Management",
  "Teamwork"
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
    setEditingSkills(editingSkills.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black">Skills & Interest</h3>
        {!isEditing ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-[#333] gap-1"
            onClick={handleEdit}
          >
            <Pencil className="size-3" />
            Edit
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-green-600 gap-1"
              onClick={handleSave}
            >
              <Check className="size-3" />
              Save
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 gap-1"
              onClick={handleCancel}
            >
              <X className="size-3" />
              Cancel
            </Button>
          </div>
        )}
      </div>

      {/* Skills Content */}
      <div className="border border-[#E4E4E4] rounded-[10px] bg-white p-5">
        <div className="flex flex-wrap gap-2.5">
          {/* Display Skills */}
          {(isEditing ? editingSkills : skills).map((skill, index) => (
            <Badge
              key={index}
              variant="outline"
              className={`px-2.5 py-1 text-xs font-medium text-[#666] border-[#B2B2B2] bg-white ${
                isEditing ? "hover:bg-red-50 cursor-pointer" : "hover:bg-gray-50"
              }`}
              onClick={isEditing ? () => removeSkill(index) : undefined}
              title={isEditing ? "Click to remove" : undefined}
            >
              {skill}
              {isEditing && (
                <X className="size-3 ml-1 text-red-500" />
              )}
            </Badge>
          ))}
          
          {/* Input Field for Adding New Skills (only in edit mode) */}
          {isEditing && (
            <Input
              value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type skill and press Enter..."
              className="flex-1 min-w-[200px] h-[28px] text-xs border-[#B2B2B2] px-2.5 py-1"
              autoFocus
            />
          )}
        </div>
        
        {/* Instructions for edit mode */}
        {isEditing && (
          <p className="text-xs text-[#999] mt-3">
            Type a skill and press Enter to add. Click on existing skills to remove them.
          </p>
        )}
      </div>
    </div>
  );
}
