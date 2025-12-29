import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiOrganizationAdmin } from "@/services/organization-admins-api";
import { OrganizationAdmin } from "@/types/organization-admin";
import { Users } from "lucide-react";
import { OrganizationAdminActions } from "./organization-admin-actions";

interface OrganizationAdminsTableProps {
  admins: OrganizationAdmin[];
  apiAdmins: ApiOrganizationAdmin[];
  selectedAdmins: string[];
  onSelectAdmin: (adminId: string) => void;
  onSelectAll: (selected: boolean) => void;
  isLoading?: boolean;
  error?: any;
  onAdminUpdated?: () => void;
}

export function OrganizationAdminsTable({
  admins,
  apiAdmins,
  selectedAdmins,
  onSelectAdmin,
  onSelectAll,
  isLoading = false,
  error,
  onAdminUpdated,
}: OrganizationAdminsTableProps) {
  const allSelected =
    admins.length > 0 && selectedAdmins.length === admins.length;

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border">
            <TableHead className="w-12 pl-[22px] hidden">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Email
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Username
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Role
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Status
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Created At
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-8">
                <div className="flex items-center justify-center">
                  <div className="relative mr-3">
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
                    <div className="absolute inset-0 w-6 h-6 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
                  </div>
                  <span className="text-sm text-gray-600 dark:text-muted-foreground">
                    Loading organization admins...
                  </span>
                </div>
              </TableCell>
            </TableRow>
          ) : admins.length === 0 || error ? (
            <TableRow>
              <TableCell colSpan={8} className="text-center py-12">
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-16 h-16 bg-gray-100 dark:bg-muted rounded-full flex items-center justify-center">
                    <Users className="h-8 w-8 text-gray-400 dark:text-muted-foreground" />
                  </div>
                  <div>
                    {error ? (
                      <>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-foreground">
                          Unable to load organization admins
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-muted-foreground mt-1">
                          There was an error loading the organization admins
                          data
                        </p>
                      </>
                    ) : (
                      <>
                        <h3 className="text-lg font-medium text-gray-900 dark:text-foreground">
                          No organization admins found
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-muted-foreground mt-1">
                          Get started by adding your first organization admin
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            admins.map((admin, index) => {
              const apiAdmin = apiAdmins[index];
              return (
                <TableRow
                  key={admin.id}
                  className="border-b border-[#E4E4E4] dark:border-border last:border-b-0 hover:bg-gray-50 dark:hover:bg-muted"
                >
                  <TableCell className="pl-[22px] hidden">
                    <Checkbox
                      checked={selectedAdmins.includes(admin.id)}
                      onCheckedChange={() => onSelectAdmin(admin.id)}
                    />
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                    {admin.name}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                    {admin.email}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium leading-[13px]">
                    {admin.username}
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    <Badge variant="outline" className="text-xs">
                      {admin.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    <Badge
                      variant={
                        admin.status === "active" ? "default" : "secondary"
                      }
                      className={
                        admin.status === "active"
                          ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400"
                          : "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400"
                      }
                    >
                      {admin.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                    {new Date(admin.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {apiAdmin && (
                      <OrganizationAdminActions
                        admin={apiAdmin}
                        onAdminUpdated={onAdminUpdated}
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
