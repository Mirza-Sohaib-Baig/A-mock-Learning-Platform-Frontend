import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Role } from "@/types/role";
import { StatusBadge } from "./status-badge";
import { TableRowActions } from "./table-row-actions";

interface RolesTableProps {
  roles: Role[];
}

export function RolesTable({ roles }: RolesTableProps) {
  return (
    <div className="border border-[#E4E4E4] rounded-[10px] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] h-[35px]">
            <TableHead className="text-[#989898] text-xs font-medium pl-[22px] w-[40px]">
              Role
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[74px]">
              Name
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[211px]">
              Email
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[120px]">
              Company Assigned
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[52px]">
              Persona
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[70px]">
              Created On
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[65px]">
              Last Active
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium w-[57px]">
              Status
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
                {role.role}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {role.name}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {role.email}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {role.companyAssigned}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {role.persona}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {role.createdOn}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {role.lastActive}
              </TableCell>
              <TableCell>
                <StatusBadge status={role.status} />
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
