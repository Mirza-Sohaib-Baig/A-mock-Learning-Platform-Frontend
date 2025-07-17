import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreVertical } from "lucide-react";
import { User } from "@/types/user";
import { Role } from "@/types/role";

interface TableRowActionsProps {
  user: User | Role;
}

export function TableRowActions({ user: _user }: TableRowActionsProps) {
  const isRole = "role" in _user && "persona" in _user;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreVertical className="h-4 w-4 text-[#989898]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>View details</DropdownMenuItem>
        <DropdownMenuItem>
          {isRole ? "Edit role" : "Edit user"}
        </DropdownMenuItem>
        {!isRole && <DropdownMenuItem>Reset password</DropdownMenuItem>}
        <DropdownMenuItem className="text-red-600 hover:text-red-600">
          {isRole ? "Delete role" : "Delete user"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
