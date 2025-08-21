"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Check, Pencil, X } from "lucide-react";
import { useState } from "react";

export function Bio() {
  const [isEditing, setIsEditing] = useState(false);
  const [bioText, setBioText] = useState(
    "A dedicated digital creator passionate about designing intuitive user experiences, developing scalable applications, and building meaningful products. Always exploring the intersection of design, code, and strategy to create solutions that make a difference."
  );
  const [editingText, setEditingText] = useState(bioText);

  const handleEdit = () => {
    setEditingText(bioText);
    setIsEditing(true);
  };

  const handleSave = () => {
    setBioText(editingText);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditingText(bioText);
    setIsEditing(false);
  };

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Bio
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

      {/* Bio Content */}
      <div className="border border-input rounded-lg bg-card p-5">
        {!isEditing ? (
          <p className="text-sm text-muted-foreground">{bioText}</p>
        ) : (
          <Textarea
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            className="text-xs text-muted-foreground resize-none focus-visible:ring-0 focus-visible:ring-offset-0 border-0 p-0 dark:bg-transparent"
            placeholder="Tell us about yourself..."
          />
        )}
      </div>
    </div>
  );
}
