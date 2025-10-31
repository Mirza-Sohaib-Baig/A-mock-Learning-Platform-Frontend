"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import { ReportFilters } from "@/types/reports";
import { FilterSection } from "./filter-section";
import { UserRoleFilter } from "./user-role-filter";
import { StatusFilter } from "./status-filter";
import { CourseFilter } from "./course-filter";
import { EnrollmentDateFilter } from "./enrollment-date-filter";
import { AssessmentTypeFilter } from "./assessment-type-filter";
import { EngagementMetricsFilter } from "./engagement-metrics-filter";
import { EvaluationMetricsFilter } from "./evaluation-metrics-filter";
import { DemographicsFilter } from "./demographics-filter";
import { EmploymentMetricsFilter } from "./employment-metrics-filter";
import { CompletionMetricsFilter } from "./completion-metrics-filter";
import { OrganizationFilter } from "./organization-filter";
import { DateRangeFilterComponent } from "./date-range-filter";

interface ReportBuilderSidebarProps {
  filters: ReportFilters;
  onChange: (filters: ReportFilters) => void;
}

/**
 * Left sidebar containing all report filter options
 * Organized into collapsible sections matching Figma mockups
 */
export function ReportBuilderSidebar({
  filters,
  onChange,
}: ReportBuilderSidebarProps) {
  return (
    <div className="w-full h-full bg-white border-r border-gray-200">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200">
        <h2 className="text-base font-semibold text-gray-900">Report Builder</h2>
      </div>

      {/* Filters */}
      <ScrollArea className="h-[calc(100vh-12rem)]">
        <div className="divide-y divide-gray-200">
          <FilterSection title="User Role" defaultOpen>
            <UserRoleFilter
              selectedRoles={filters.userRoles}
              onChange={(userRoles) => onChange({ ...filters, userRoles })}
            />
          </FilterSection>

          <FilterSection title="Status">
            <StatusFilter
              selectedStatuses={filters.statuses}
              onChange={(statuses) => onChange({ ...filters, statuses })}
            />
          </FilterSection>

          <FilterSection title="Course">
            <CourseFilter
              selectedCourseIds={filters.courseIds}
              onChange={(courseIds) => onChange({ ...filters, courseIds })}
            />
          </FilterSection>

          <FilterSection title="Enrollment Date Range">
            <EnrollmentDateFilter
              dateRange={filters.enrollmentDateRange}
              onChange={(enrollmentDateRange) =>
                onChange({ ...filters, enrollmentDateRange })
              }
            />
          </FilterSection>

          <FilterSection title="Assessment Type">
            <AssessmentTypeFilter
              selectedTypes={filters.assessmentTypes}
              onChange={(assessmentTypes) => onChange({ ...filters, assessmentTypes })}
            />
          </FilterSection>

          <FilterSection title="Engagement Metrics">
            <EngagementMetricsFilter
              metrics={filters.engagementMetrics}
              onChange={(engagementMetrics) =>
                onChange({ ...filters, engagementMetrics })
              }
            />
          </FilterSection>

          <FilterSection title="Evaluation Metrics">
            <EvaluationMetricsFilter
              metrics={filters.evaluationMetrics}
              onChange={(evaluationMetrics) =>
                onChange({ ...filters, evaluationMetrics })
              }
            />
          </FilterSection>

          <FilterSection title="Demographics" disabled>
            <DemographicsFilter
              metrics={filters.demographicMetrics}
              onChange={(demographicMetrics) =>
                onChange({ ...filters, demographicMetrics })
              }
            />
          </FilterSection>

          <FilterSection title="Employment Metrics">
            <EmploymentMetricsFilter
              metrics={filters.employmentMetrics}
              onChange={(employmentMetrics) =>
                onChange({ ...filters, employmentMetrics })
              }
            />
          </FilterSection>

          <FilterSection title="Completion Metrics">
            <CompletionMetricsFilter
              metrics={filters.completionMetrics}
              onChange={(completionMetrics) =>
                onChange({ ...filters, completionMetrics })
              }
            />
          </FilterSection>

          <FilterSection title="Organization">
            <OrganizationFilter
              selectedOrgIds={filters.organizationIds}
              onChange={(organizationIds) => onChange({ ...filters, organizationIds })}
            />
          </FilterSection>

          <FilterSection title="Date Range">
            <DateRangeFilterComponent
              dateRange={filters.dateRange}
              onChange={(dateRange) => onChange({ ...filters, dateRange })}
            />
          </FilterSection>
        </div>
      </ScrollArea>
    </div>
  );
}

