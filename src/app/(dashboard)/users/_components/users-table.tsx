import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { User } from "@/types/user";
import { RoleBadge } from "./role-badge";
import { StatusBadge } from "./status-badge";
import { TableRowActions } from "./table-row-actions";

interface UsersTableProps {
  users: User[];
  selectedUsers: string[];
  onSelectUser: (userId: string) => void;
  onSelectAll: (selected: boolean) => void;
}

export function UsersTable({
  users,
  selectedUsers,
  onSelectUser,
  onSelectAll,
}: UsersTableProps) {
  const allSelected = users.length > 0 && selectedUsers.length === users.length;

  return (
    <div className="border border-[#E4E4E4] rounded-[10px] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4]">
            <TableHead className="w-12 pl-4">
              <Checkbox
                checked={allSelected}
                onCheckedChange={onSelectAll}
                className="border-2 border-[#333] data-[state=checked]:bg-[#333] data-[state=checked]:border-[#333]"
              />
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Name
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Email
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Role
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Enrolled Courses
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Last Active
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Status
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow
              key={user.id}
              className="border-b border-[#E4E4E4] last:border-b-0"
            >
              <TableCell className="pl-4">
                <Checkbox
                  checked={selectedUsers.includes(user.id)}
                  onCheckedChange={() => onSelectUser(user.id)}
                  className="border-2 border-[#A1A1A1] data-[state=checked]:bg-[#A1A1A1] data-[state=checked]:border-[#A1A1A1]"
                />
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {user.name}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {user.email}
              </TableCell>
              <TableCell>
                {user.roles.map((role) => (
                  <RoleBadge key={role.id} role={role.name} />
                ))}

                {/* <RoleBadge role={user.role} /> */}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {user.enrolledCourses ?? "-"}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {user.lastActive}
              </TableCell>
              <TableCell>
                <StatusBadge status={user.status} />
              </TableCell>
              <TableCell>
                <TableRowActions user={user} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
