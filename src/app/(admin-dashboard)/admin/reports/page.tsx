"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Download, Plus } from "lucide-react";
import { useState } from "react";
import { MetricCard } from "../_components/metric-card";
import { AddWidgetPanel } from "./_components/add-widget-panel";
import { ReportsList } from "./_components/reports-list";
import { mockRecentReports } from "./_data/mock-reports-data";
import { allWidgets, Widget } from "./_data/widget-data";
import { getWidgetIcon } from "./_utils/icon-mapper";

export default function ReportsPage() {
  // Widget state management
  const [isWidgetPanelOpen, setIsWidgetPanelOpen] = useState(false);
  const [widgets, setWidgets] = useState<Widget[]>(allWidgets);
  const [pendingWidgets, setPendingWidgets] = useState<Widget[]>(allWidgets);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("en-US").format(value);
  };

  // Get active and available widgets
  const activeWidgets = widgets.filter((widget) => widget.isActive);
  const availableWidgets = widgets.filter((widget) => !widget.isActive);

  // Widget panel handlers
  const handleOpenWidgetPanel = () => {
    setPendingWidgets([...widgets]);
    setIsWidgetPanelOpen(true);
  };

  const handleCloseWidgetPanel = () => {
    setIsWidgetPanelOpen(false);
  };

  const handleToggleWidget = (widgetId: string) => {
    setPendingWidgets((prev) =>
      prev.map((widget) =>
        widget.id === widgetId
          ? { ...widget, isActive: !widget.isActive }
          : widget
      )
    );
  };

  const handleSaveWidgets = () => {
    setWidgets([...pendingWidgets]);
    setIsWidgetPanelOpen(false);
  };

  const handleCancelWidgets = () => {
    setPendingWidgets([...widgets]);
    setIsWidgetPanelOpen(false);
  };

  return (
    <>
      <Header>
        <div>
          <h1 className="font-semibold text-lg">Reports & Analytics</h1>
          <p className="text-gray-500 text-sm">
            Monitor platform performance and analyze trends
          </p>
        </div>
      </Header>

      <div className="w-full min-h-screen bg-white">
        <div className="w-full px-6 py-6">
          <div className="space-y-8">
            {/* Key Metrics Section */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-black font-semibold text-sm">
                  Key Metrics
                </h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleOpenWidgetPanel}
                  className="text-white border-0 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Widget
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {activeWidgets.map((widget) => (
                  <MetricCard
                    key={widget.id}
                    title={widget.title}
                    value={widget.value}
                    icon={getWidgetIcon(widget.iconType)}
                    backgroundColor={widget.backgroundColor}
                    iconBackgroundColor={widget.iconBackgroundColor}
                  />
                ))}
              </div>
            </section>

            {/* Recent Reports Section */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-black font-semibold text-sm">
                  Recent Reports
                </h2>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-gray-600 border-gray-300 hover:bg-gray-50"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export to Excel
                  </Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Generate New Report
                  </Button>
                </div>
              </div>

              <ReportsList reports={mockRecentReports} />
            </section>
          </div>
        </div>
      </div>

      {/* Add Widget Panel */}
      <AddWidgetPanel
        isOpen={isWidgetPanelOpen}
        onClose={handleCloseWidgetPanel}
        activeWidgets={pendingWidgets.filter((widget) => widget.isActive)}
        availableWidgets={pendingWidgets.filter((widget) => !widget.isActive)}
        onToggleWidget={handleToggleWidget}
        onSave={handleSaveWidgets}
        onCancel={handleCancelWidgets}
      />
    </>
  );
}
