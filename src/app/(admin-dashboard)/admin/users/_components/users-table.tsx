import { Checkbox } from "@/components/ui/checkbox";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { User } from "@/types/user";
import { RoleBadge } from "./role-badge";
import { StatusBadge } from "./status-badge";
import { TableRowActions } from "./table-row-actions";
import { useAuth } from "@/hooks/use-auth";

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
  const { user: currentUser } = useAuth();

  return (
    <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4] dark:border-border">
            <TableHead className="w-12 pl-4">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Name
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Email
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Role
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Organization
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Last Active
            </TableHead>
            <TableHead className="text-[#989898] dark:text-muted-foreground text-xs font-medium">
              Status
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow
              key={user.id}
              className="border-b border-[#E4E4E4] dark:border-border last:border-b-0"
            >
              <TableCell className="pl-4">
                <Checkbox
                  checked={selectedUsers.includes(user.id)}
                  onCheckedChange={(checked) => onSelectUser(user.id)}
                />
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {user.name || user.fullName}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {user.email}
              </TableCell>
              <TableCell>
                {(user.roles && user.roles.length > 0) ? (
                  user.roles.map((role, index) => (
                    <RoleBadge key={`${user.id}-role-${index}`} role={role.name} />
                  ))
                ) : user.roleName ? (
                  <RoleBadge role={user.roleName} />
                ) : (
                  <span className="text-gray-400 dark:text-muted-foreground text-xs">No role assigned</span>
                )}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {user.userOrganizations && user.userOrganizations.length > 0
                  ? user.userOrganizations[0].organizationName
                  : "-"}
              </TableCell>
              <TableCell className="text-[#333] dark:text-foreground text-xs font-medium">
                {(() => {
                  const dateString = user.lastActive || user.dateCreated;
                  if (!dateString) return "-";
                  try {
                    const date = new Date(dateString);
                    return date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });
                  } catch {
                    return dateString;
                  }
                })()}
              </TableCell>
              <TableCell>
                <StatusBadge status={typeof user.status === "number" ? (user.status === 1 ? "Active" : "Inactive") : user.status} />
              </TableCell>
              <TableCell>
                <TableRowActions user={user} currentUser={currentUser} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
