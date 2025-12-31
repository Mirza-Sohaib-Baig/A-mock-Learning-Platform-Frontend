'use client';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Filter, Calendar } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminFromWhoami } from "@/lib/whoami-permissions";
import { useRoles } from "@/hooks/use-roles";
import { useAllOrganizations } from "@/hooks/use-organizations";
import {
  advanceFilterSchema,
  type AdvanceFilterFormData,
  employmentStatusOptions,
  statusOptions,
} from "./schemas/advance-filter";

interface AdvanceFilterProps {
  onFiltersApply?: (filters: AdvanceFilterFormData) => void;
  initialFilters?: AdvanceFilterFormData;
}

export function AdvanceFilter({ onFiltersApply, initialFilters }: AdvanceFilterProps) {
  const [open, setOpen] = useState(false);
  const { whoamiUser } = useAuth();
  const { roles, loading: rolesLoading } = useRoles();
  const isSuperadmin = isSuperadminFromWhoami(whoamiUser);
  const { data: organizations = [], isLoading: organizationsLoading } = useAllOrganizations(isSuperadmin);

  const form = useForm<AdvanceFilterFormData>({
    resolver: zodResolver(advanceFilterSchema),
    defaultValues: {
      role: initialFilters?.role || "all",
      joinDateFrom: initialFilters?.joinDateFrom || "",
      joinDateTo: initialFilters?.joinDateTo || "",
      organizationId: initialFilters?.organizationId || "all",
      phoneNumber: initialFilters?.phoneNumber || "",
      employmentStatus: initialFilters?.employmentStatus || "all",
      status: initialFilters?.status || "all",
    },
  });

  const onSubmit = (data: AdvanceFilterFormData) => {
    if (onFiltersApply) {
      // Convert "all" values to empty strings/undefined for API
      const processedData = {
        ...data,
        role: data.role === "all" ? "" : data.role,
        organizationId: data.organizationId === "all" ? "" : data.organizationId,
        employmentStatus: data.employmentStatus === "all" ? "" : data.employmentStatus,
        status: data.status === "all" ? "" : data.status,
      };
      onFiltersApply(processedData);
    }
    setOpen(false);
  };

  const getDefaultValues = () => ({
    role: "all",
    joinDateFrom: "",
    joinDateTo: "",
    organizationId: "all",
    phoneNumber: "",
    employmentStatus: "all",
    status: "all",
  });

  const onClearFilters = () => {
    const clearedValues = getDefaultValues();
    form.reset(clearedValues);
    
    // Apply cleared filters immediately
    if (onFiltersApply) {
      const processedData = {
        ...clearedValues,
        role: "",
        organizationId: "",
        employmentStatus: "",
        status: "",
      };
      onFiltersApply(processedData);
    }
  };

  const onCancel = () => {
    form.reset(getDefaultValues());
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-[#666666] hover:bg-gray-100"
        >
          <Filter className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[400px] sm:w-[540px] flex flex-col p-0">
        <SheetHeader className="border-b px-6 py-4 flex-shrink-0">
          <SheetTitle>Advanced Filter</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6 w-full"
            >
              {/* Role */}
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "all"}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder={rolesLoading ? "Loading roles..." : "Select role"} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="all">All Roles</SelectItem>
                        {rolesLoading ? (
                          <SelectItem value="loading" disabled>
                            Loading roles...
                          </SelectItem>
                        ) : roles && roles.length > 0 ? (
                          roles
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((role) => (
                              <SelectItem key={role.id} value={role.name}>
                                {role.name}
                              </SelectItem>
                            ))
                        ) : (
                          <SelectItem value="no-roles" disabled>
                            No roles available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {/* Join Date Range */}
              <div className="space-y-3">
                <FormLabel>Join Date</FormLabel>
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="joinDateFrom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-gray-600">From</FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              type="date"
                              {...field}
                              className="pl-9 text-sm"
                            />
                          </FormControl>
                          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                        </div>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="joinDateTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-gray-600">To</FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              type="date"
                              {...field}
                              className="pl-9 text-sm"
                            />
                          </FormControl>
                          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Organization - Only for Superadmin */}
              {isSuperadmin && (
                <FormField
                  control={form.control}
                  name="organizationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Organization</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || "all"}>
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={organizationsLoading ? "Loading organizations..." : "Select organization"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="all">All Organizations</SelectItem>
                          {organizationsLoading ? (
                            <SelectItem value="loading" disabled>
                              Loading organizations...
                            </SelectItem>
                          ) : organizations && organizations.length > 0 ? (
                            organizations.map((org) => (
                              <SelectItem key={org.organizationId} value={org.organizationId}>
                                {org.name}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-orgs" disabled>
                              No organizations available
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              )}

              {/* Phone Number */}
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Search by phone number..."
                        {...field}
                        className="w-full"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Employment Status */}
              <FormField
                control={form.control}
                name="employmentStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Employment Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "all"}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select employment status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        {employmentStatusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || "all"}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />

            </form>
          </Form>
        </div>
        <div className="border-t px-6 py-4 flex-shrink-0 bg-background">
          <div className="flex justify-between gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClearFilters}
              className="px-6"
            >
              Clear Filters
            </Button>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="px-6"
              >
                Cancel
              </Button>
              <Button 
                type="button"
                onClick={form.handleSubmit(onSubmit)}
                className="px-6"
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
