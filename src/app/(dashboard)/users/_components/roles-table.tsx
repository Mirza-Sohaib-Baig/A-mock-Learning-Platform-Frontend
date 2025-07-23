import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RoleWithPermissions } from "@/types/permission";
import { StatusBadge } from "./status-badge";
import { TableRowActions } from "./table-row-actions";

interface RolesTableProps {
  roles: RoleWithPermissions[];
}

export function RolesTable({ roles }: RolesTableProps) {
  return (
    <div className="border border-[#E4E4E4] rounded-[10px] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] h-[35px]">
            <TableHead className="text-[#989898] text-xs font-medium pl-[22px] w-[40px]">
              Role Name
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[120px]">
              Permissions Count
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[100px]">
              Created On
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[100px]">
              Updated On
            </TableHead>
            <TableHead className="w-[20px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {roles.map((role) => (
            <TableRow
              key={role.id}
              className="border-b border-[#E4E4E4] last:border-b-0 h-[33px]"
            >
              <TableCell className="text-[#333] text-xs font-medium pl-[22px]">
                {role.name}
              </TableCell>
                                    <TableCell className="text-[#333] text-xs font-medium">
                        {(() => {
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
                                    <TableCell className="text-[#333] text-xs font-medium">
                        {role.createdAt ? new Date(role.createdAt).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell className="text-[#333] text-xs font-medium">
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
