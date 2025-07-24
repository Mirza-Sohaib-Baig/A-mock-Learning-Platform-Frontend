"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ColorPickerProps {
  color?: string;
  onColorChange?: (color: string) => void;
  children?: React.ReactNode;
  className?: string;
}

const defaultColors = [
  "#000000", "#1A59C5", "#9333EA", "#FC9F09", "#1CD00C", "#16B4A2",
  "#FF0000", "#FF6B35", "#F7931E", "#FFD23F", "#6EEB83", "#1B9AAA",
  "#7209B7", "#4361EE", "#3A0CA3", "#480CA8", "#3F37C9",
  "#4CC9F0", "#4895EF", "#560BAD", "#F72585", "#B5179E", "#7209B7",
  "#3A0CA3", "#4361EE", "#4CC9F0", "#4895EF", "#F72585"
];

export function ColorPicker({
  color = "#000000",
  onColorChange,
  children,
  className,
}: ColorPickerProps) {
  const [selectedColor, setSelectedColor] = React.useState(color);

  const handleColorSelect = (newColor: string) => {
    setSelectedColor(newColor);
    onColorChange?.(newColor);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        {children || (
          <Button
            variant="ghost"
            className={cn("border rounded-lg h-9", className)}
          >
            <span
              className="w-3 h-3 rounded"
              style={{ backgroundColor: selectedColor }}
            />
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent className="w-64 p-4" align="start">
        <div className="space-y-3">
          <div className="text-sm font-medium">Select Color</div>
          <div className="grid grid-cols-6 gap-2">
            {defaultColors.map((colorOption) => (
              <button
                key={colorOption}
                className={cn(
                  "w-8 h-8 rounded border-2 transition-all hover:scale-110",
                  selectedColor === colorOption
                    ? "border-gray-800 scale-110"
                    : "border-gray-200"
                )}
                style={{ backgroundColor: colorOption }}
                onClick={() => handleColorSelect(colorOption)}
                title={colorOption}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Custom:</span>
            <input
              type="color"
              value={selectedColor}
              onChange={(e) => handleColorSelect(e.target.value)}
              className="w-8 h-8 rounded border border-gray-200 cursor-pointer"
            />
            <span className="text-xs font-mono text-gray-600">
              {selectedColor}
            </span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
} 