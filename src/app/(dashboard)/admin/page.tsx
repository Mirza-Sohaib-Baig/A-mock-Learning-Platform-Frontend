import { Header } from "../_components/header";
import { MetricCard } from "./_components/metric-card";
import { CoursePopularityChart } from "./_components/course-popularity-chart";
import { PopularCourses } from "./_components/popular-courses";
import { RecentCoursesTable } from "./_components/recent-courses-table";
import {
  TotalUsersIcon,
  TotalRevenueIcon,
  SalesIcon,
  AverageRevenueIcon,
  RevenueMembershipIcon,
  ChurnRateIcon,
  WavingHandIcon,
  ChatBotIcon,
} from "@/components/icons";

export default function Admin() {
  return (
    <>
      <Header>
        <div className="flex items-center gap-2">
          <div>
            <h1 className="font-semibold text-lg">Welcome back!</h1>
            <p className="text-gray-500 text-sm">
              All your admin insights are below.
            </p>
          </div>
          <WavingHandIcon size={23} />
        </div>
      </Header>

      <div className="w-full min-h-screen bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Main Content */}
            <div className="xl:col-span-3 space-y-6">
              {/* Key Metrics */}
              <section>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-black font-semibold text-sm">
                    Key Metrics
                  </h2>
                  <button className="text-[#989898] text-sm font-semibold hover:text-gray-700 transition-colors">
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <MetricCard
                    title="Total Users"
                    value="2,847"
                    icon={<TotalUsersIcon />}
                    backgroundColor="#E9EFF3"
                    iconBackgroundColor="#1A59C5"
                  />
                  <MetricCard
                    title="Total Revenue"
                    value="$75,400"
                    icon={<TotalRevenueIcon />}
                    backgroundColor="#E3F8F5"
                    iconBackgroundColor="#16B4A2"
                  />
                  <MetricCard
                    title="Sales (Courses)"
                    value="2,020"
                    icon={<SalesIcon />}
                    backgroundColor="#FFF6E7"
                    iconBackgroundColor="#FC9F09"
                  />
                  <MetricCard
                    title="Average Revenue Per User"
                    value="$42.75"
                    icon={<AverageRevenueIcon />}
                    backgroundColor="#FAF5FF"
                    iconBackgroundColor="#9333EA"
                  />
                  <MetricCard
                    title="Revenue by Membership"
                    value="$12,400"
                    icon={<RevenueMembershipIcon />}
                    backgroundColor="#F0FDEF"
                    iconBackgroundColor="#26C817"
                  />
                  <MetricCard
                    title="Latest Churn Rate"
                    value="7.2%"
                    icon={<ChurnRateIcon />}
                    backgroundColor="#E9FCFF"
                    iconBackgroundColor="#13B0CC"
                  />
                </div>
              </section>

              {/* Course Popularity & Trends */}
              <CoursePopularityChart />

              {/* Recent Courses */}
              <RecentCoursesTable />
            </div>

            {/* Popular Courses Sidebar */}
            <div className="xl:col-span-1 flex flex-col border-l border-gray-200 pl-6">
              <div className="flex-1 xl:sticky xl:top-6 h-full">
                <PopularCourses />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chat Bot */}
      <button
        className="fixed bottom-6 right-6 hover:scale-105 transition-transform duration-200 z-50"
        aria-label="Open chat"
      >
        <ChatBotIcon size={61} />
      </button>
    </>
  );
}
