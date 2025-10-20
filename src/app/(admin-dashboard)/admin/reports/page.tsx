"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import {
  DollarSign,
  Download,
  Plus,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { MetricCard } from "../_components/metric-card";
import { ReportsList } from "./_components/reports-list";
import { mockKeyMetrics, mockRecentReports } from "./_data/mock-reports-data";

export default function ReportsPage() {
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
                  className="text-white border-0 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Widget
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                  title="Total Users"
                  value={formatNumber(mockKeyMetrics.totalUsers)}
                  icon={<Users className="h-6 w-6" />}
                  backgroundColor="#E9EFF3"
                  iconBackgroundColor="#1A59C5"
                />
                <MetricCard
                  title="Total Revenue"
                  value={formatCurrency(mockKeyMetrics.totalRevenue)}
                  icon={<DollarSign className="h-6 w-6" />}
                  backgroundColor="#E3F8F5"
                  iconBackgroundColor="#16B4A2"
                />
                <MetricCard
                  title="Sales (Courses)"
                  value={formatNumber(mockKeyMetrics.salesCourses)}
                  icon={<TrendingUp className="h-6 w-6" />}
                  backgroundColor="#FFF6E7"
                  iconBackgroundColor="#FC9F09"
                />
                <MetricCard
                  title="Average Revenue Per User"
                  value={formatCurrency(mockKeyMetrics.averageRevenuePerUser)}
                  icon={<UserCheck className="h-6 w-6" />}
                  backgroundColor="#F3E8FF"
                  iconBackgroundColor="#8B5CF6"
                />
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
    </>
  );
}
