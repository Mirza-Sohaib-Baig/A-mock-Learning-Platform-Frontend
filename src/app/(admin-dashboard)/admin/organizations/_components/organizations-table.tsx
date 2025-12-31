import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiOrganization } from "@/services/organizations-api";
import { Organization } from "@/types/organization";
import { Building2 } from "lucide-react";
import { OrganizationActions } from "./organization-actions";

interface OrganizationsTableProps {
  organizations: Organization[];
  apiOrganizations: ApiOrganization[];
  selectedOrganizations: string[];
  onSelectOrganization: (organizationId: string) => void;
  onSelectAll: (selected: boolean) => void;
  isLoading?: boolean;
  error?: any;
  onOrganizationUpdated?: () => void;
}

export function OrganizationsTable({
  organizations,
  apiOrganizations,
  selectedOrganizations,
  onSelectOrganization,
  onSelectAll,
  isLoading = false,
  error,
  onOrganizationUpdated,
}: OrganizationsTableProps) {
  const allSelected =
    organizations.length > 0 &&
    selectedOrganizations.length === organizations.length;

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border">
            <TableHead className="w-12 pl-[22px] hidden">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Organization Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Email
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Status
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Created Date
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-8">
                <div className="flex items-center justify-center">
                  <div className="relative mr-3">
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
                    <div className="absolute inset-0 w-6 h-6 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-muted-foreground">
                    Loading organizations...
                  </span>
                </div>
              </TableCell>
            </TableRow>
          ) : organizations.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-12">
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-muted rounded-full flex items-center justify-center">
                    <Building2 className="h-8 w-8 text-gray-400 dark:text-muted-foreground" />
                  </div>
                  <div>
                    {error ? (
                      <>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-foreground">
                          Unable to load organizations
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-muted-foreground mt-1">
                          There was an error loading the organizations data
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-foreground">
                          No organizations found
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-muted-foreground mt-1">
                          Get started by creating your first organization
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            organizations.map((organization, index) => {
              const apiOrganization = apiOrganizations[index];
              return (
                <TableRow
                  key={organization.id}
                  className="border-b border-[#E4E4E4] dark:border-border last:border-b-0 hover:bg-gray-50 dark:hover:bg-muted"
                >
                  <TableCell className="pl-[22px] hidden">
                    <Checkbox
                      checked={selectedOrganizations.includes(organization.id)}
                      onCheckedChange={() =>
                        onSelectOrganization(organization.id)
                      }
                    />
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                    {organization.name}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                    {organization.email}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        organization.status === "active"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400"
                          : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400"
                      }`}
                    >
                      {organization.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    {new Date(organization.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {apiOrganization && (
                      <OrganizationActions
                        organization={apiOrganization}
                        onOrganizationUpdated={onOrganizationUpdated}
                      />
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
