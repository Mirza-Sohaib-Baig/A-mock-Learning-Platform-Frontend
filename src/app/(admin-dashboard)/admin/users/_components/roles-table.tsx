import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { RoleWithPermissions } from "@/types/permission";
import { StatusBadge } from "./status-badge";
import { TableRowActions } from "./table-row-actions";

interface RolesTableProps {
  roles: RoleWithPermissions[];
  selectedRoles: string[];
  onSelectRole: (roleId: string) => void;
  onSelectAll: (selected: boolean) => void;
}

export function RolesTable({ roles, selectedRoles, onSelectRole, onSelectAll }: RolesTableProps) {
  const allSelected = roles.length > 0 && selectedRoles.length === roles.length;
  const someSelected = selectedRoles.length > 0 && selectedRoles.length < roles.length;

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border h-[35px]">
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium pl-[22px] w-[40px]">
              <Checkbox
                checked={allSelected}
                ref={(el) => {
                  if (el) {
                    (el as HTMLInputElement).indeterminate = someSelected;
                  }
                }}
                onCheckedChange={onSelectAll}
                className="data-[state=checked]:bg-[#0C5FED] data-[state=checked]:border-[#0C5FED]"
              />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[40px]">
              Role Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[120px]">
              Organization
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[120px]">
              Permissions Count
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[80px]">
              Status
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[100px]">
              Created On
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium w-[100px]">
              Updated On
            </TableHead>
            <TableHead className="w-[20px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.map((role) => (
            <TableRow
              key={role.id}
              className="border-b border-[#E4E4E4] dark:border-border last:border-b-0 h-[33px]"
            >
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium pl-[22px]">
                <Checkbox
                  checked={selectedRoles.includes(role.id)}
                  onCheckedChange={() => onSelectRole(role.id)}
                  className="data-[state=checked]:bg-[#0C5FED] data-[state=checked]:border-[#0C5FED]"
                />
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium capitalize">
                {role.name}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {role.organizationName || "-"}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {role.permissionCount !== undefined 
                  ? role.permissionCount 
                  : (() => {
                      // Fallback: calculate count if permissionCount is not available
                      if (!role.permissions) return 0;
                      let count = 0;
                      Object.values(role.permissions).forEach(module => {
                        Object.values(module).forEach(func => {
                          Object.values(func).forEach(isEnabled => {
                            if (isEnabled) count++;
                          });
                        });
                      });
                      return count;
                    })()}
              </TableCell>
              <TableCell>
                <StatusBadge status={role.status === true ? "Active" : "Inactive"} />
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {role.createdAt ? new Date(role.createdAt).toLocaleDateString() : '-'}
              </TableCell>
                      <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                        {role.updatedAt ? new Date(role.updatedAt).toLocaleDateString() : '-'}
                      </TableCell>
              <TableCell className="pr-[18px]">
                <TableRowActions user={role} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
