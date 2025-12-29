"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import { Widget } from "../_data/widget-data";
import { getWidgetIcon } from "../_utils/icon-mapper";

interface AddWidgetPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeWidgets: Widget[];
  availableWidgets: Widget[];
  onToggleWidget: (widgetId: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function AddWidgetPanel({
  isOpen,
  onClose,
  activeWidgets,
  availableWidgets,
  onToggleWidget,
  onSave,
  onCancel,
}: AddWidgetPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="w-96 h-full bg-white dark:bg-card shadow-2xl border-l border-gray-200 dark:border-border flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-border">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-foreground">Add a widget</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-muted"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Your Active Widgets */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-foreground mb-2">
              Your Active Widgets
            </h3>
            <p className="text-xs text-gray-500 dark:text-muted-foreground mb-4">
              These widgets are currently added to your dashboard.
            </p>
            <div className="space-y-3">
              {activeWidgets.map((widget) => (
                <div
                  key={widget.id}
                  className="p-4 rounded-lg border border-gray-200 dark:border-border"
                  style={{ backgroundColor: widget.backgroundColor }}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={true}
                      onCheckedChange={() => onToggleWidget(widget.id)}
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: widget.iconBackgroundColor }}
                    >
                      <div className="text-white">
                        {getWidgetIcon(widget.iconType)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-foreground truncate">
                        {widget.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-muted-foreground">{widget.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Available Widgets */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2">
              Available Widgets
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Add more widgets to customize your dashboard.
            </p>
            <div className="space-y-3">
              {availableWidgets.map((widget) => (
                <div
                  key={widget.id}
                  className="p-4 rounded-lg border border-gray-200 dark:border-border"
                  style={{ backgroundColor: widget.backgroundColor }}
                >
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={false}
                      onCheckedChange={() => onToggleWidget(widget.id)}
                      className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
                    />
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: widget.iconBackgroundColor }}
                    >
                      <div className="text-white">
                        {getWidgetIcon(widget.iconType)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-foreground truncate">
                        {widget.title}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-muted-foreground">{widget.value}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex gap-3">
          <Button variant="outline" onClick={onCancel} className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={onSave}
            className="flex-1 text-white border-0 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
          >
            Done Editing
          </Button>
        </div>
      </div>
    </div>
  );
}
