"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Download, Plus } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { MetricCard } from "../_components/metric-card";
import { AddWidgetPanel } from "./_components/add-widget-panel";
import { ReportsList } from "./_components/reports-list";
import { useReports } from "@/hooks/use-reports";
import { allWidgets, Widget } from "./_data/widget-data";
import { getWidgetIcon } from "./_utils/icon-mapper";
import { ReportsListSkeleton } from "./_components/shared/report-skeleton";
import { EmptyState } from "./_components/shared/empty-state";
import { FileText } from "lucide-react";
import { usePermission } from "@/hooks/use-permission";

export default function ReportsPage() {
  const router = useRouter();
  const { canCreate } = usePermission("Reports", "Report");
  
  // Fetch real reports data
  const { data: reportsResponse, isLoading: isLoadingReports } = useReports();
  const reports = reportsResponse?.data?.reports || [];
  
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
          <h1 className="font-semibold text-lg text-foreground">Reports & Analytics</h1>
          <p className="text-gray-500 dark:text-muted-foreground text-sm">
            Monitor platform performance and analyze trends
          </p>
        </div>
      </Header>

      <div className="w-full min-h-screen bg-white dark:bg-background">
        <div className="w-full px-6 py-6">
          <div className="space-y-8">
            {/* Key Metrics Section */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-black dark:text-foreground font-semibold text-sm">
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
                    className="text-gray-600 dark:text-muted-foreground border-gray-300 dark:border-border hover:bg-gray-50 dark:hover:bg-muted"
                    disabled
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export to Excel
                  </Button>
                  {canCreate && (
                    <Button
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                      onClick={() => router.push("/admin/reports/new")}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Generate New Report
                    </Button>
                  )}
                </div>
              </div>

              {isLoadingReports ? (
                <ReportsListSkeleton count={3} />
              ) : reports.length === 0 ? (
                <EmptyState
                  title="No reports generated yet"
                  description="Create your first report to analyze student progress and engagement"
                  icon={<FileText className="h-12 w-12 text-gray-400" />}
                  action={
                    canCreate ? (
                      <Button
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={() => router.push("/admin/reports/new")}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Generate Your First Report
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <ReportsList reports={reports} />
              )}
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
