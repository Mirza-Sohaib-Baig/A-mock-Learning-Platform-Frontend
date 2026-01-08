import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

import { Button } from "@/components/ui/button";
import { MoreVertical, Edit, Trash2, UserCheck, UserX, Eye, AlertTriangle, Key } from "lucide-react";
import { User } from "@/types/user";
import { Role } from "@/types/role";
import { RoleWithPermissions } from "@/types/permission";
import { useRoles } from "@/hooks/use-roles";
import { useUsers } from "@/hooks/use-users";
import { EditUser } from "./edit-user";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserDetailsDialog } from "./user-details-dialog";
import { isAdminRole, isSuperadminRole } from "@/lib/role-utils";
import type { User as AuthWhoamiUser } from "@/common/enums/role.enum";
import { usePermission } from "@/hooks/use-permission";

interface TableRowActionsProps {
  user: User | Role | RoleWithPermissions;
  currentUser?: AuthWhoamiUser | null;
}

export function TableRowActions({ user: _user, currentUser }: TableRowActionsProps) {
  const router = useRouter();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [resetPasswordDialogOpen, setResetPasswordDialogOpen] = useState(false);
  const [userDetailsDialogOpen, setUserDetailsDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const isRole = "role" in _user && "persona" in _user;
  const isRoleWithPermissions = "permissions" in _user;
  const isUser = !isRole && !isRoleWithPermissions;
  
  // Check permissions for Users.Account module (only for user rows, not roles)
  const { canEdit: canEditUser, canDelete: canDeleteUser } = usePermission("Users", "Account");
  
  // Check permissions for Users.Roles module (for role rows)
  const { canEdit: canEditRole, canDelete: canDeleteRole } = usePermission("Users", "Roles");
  // Check if this is a system role
  const isSystemRole = isRoleWithPermissions && "isSystemRole" in _user && (_user as RoleWithPermissions).isSystemRole === true;
  
  // Normalize role strings like: superadmin, Superadmin, super_admin, Super_Admin
  const normalizeRole = (role: string) => role.toLowerCase().replace(/[\s_]/g, "");
  const hasSuperadminRole = (roles?: string[]) =>
    Array.isArray(roles) && roles.some((r) => normalizeRole(r) === "superadmin");
  const hasAdminRole = (roles?: string[]) =>
    Array.isArray(roles) && roles.some((r) => normalizeRole(r) === "admin");
  
  // Check if current user is super admin
  const isCurrentUserSuperAdmin =
    !!currentUser &&
    (isSuperadminRole(currentUser.roles || []) || hasSuperadminRole(currentUser.roles));

  // Check if current user is admin (non-superadmin)
  const isCurrentUserAdmin =
    !!currentUser &&
    (isAdminRole(currentUser.roles || []) || hasAdminRole(currentUser.roles)) &&
    !isCurrentUserSuperAdmin;
  
  // Check if the user in the row is the same as current user
  // Handle both userId and id fields, and compare with currentUser.userId
  const rowUserIds =
    isUser && ("userId" in _user || "id" in _user)
      ? [("userId" in _user ? (_user.userId as string) : undefined), ("id" in _user ? (_user.id as string) : undefined)].filter(Boolean)
      : [];
  const isCurrentUser = !!currentUser && rowUserIds.includes(currentUser.userId);
  
  // Hide delete and deactivate if current user (admin/superadmin) is trying to modify themselves
  const shouldDisableSelfModification = (isCurrentUserSuperAdmin || isCurrentUserAdmin) && isCurrentUser;
  
  const { deleteRole, updateRoleStatus, isDeleting: isDeletingRole, isUpdatingStatus: isUpdatingRoleStatus } = useRoles();
  const { deleteUser, updateUserStatus, resetPassword, isDeleting: isDeletingUser, isUpdatingStatus, isResettingPassword } = useUsers();

  const handleDeleteRole = () => {
    if (isRoleWithPermissions && "id" in _user) {
      deleteRole(_user.id);
      setDeleteDialogOpen(false);
    }
  };

  const handleDeleteUser = () => {
    if (isUser && ("userId" in _user || "id" in _user)) {
      const userId = "userId" in _user ? _user.userId as string : _user.id as string;
      deleteUser(userId);
      setDeleteDialogOpen(false);
    }
  };

  const handleDeleteUserClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteRoleClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleResetPassword = () => {
    if (isUser && ("userId" in _user || "id" in _user)) {
      const userId = "userId" in _user ? _user.userId as string : _user.id as string;
      resetPassword(userId);
      setResetPasswordDialogOpen(false);
    }
  };

  const handleResetPasswordClick = () => {
    setResetPasswordDialogOpen(true);
  };

  const handleToggleStatus = () => {
    if (isUser && ("userId" in _user || "id" in _user) && "status" in _user) {
      const userId = "userId" in _user ? _user.userId as string : _user.id as string;
      
      // Convert status to proper format for comparison
      let currentStatus: "active" | "inactive";
      if (typeof _user.status === "number") {
        currentStatus = _user.status === 1 ? "active" : "inactive";
      } else if (typeof _user.status === "string") {
        currentStatus = _user.status.toLowerCase() as "active" | "inactive";
      } else {
        currentStatus = "active"; // default
      }
      
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      updateUserStatus({ id: userId, status: newStatus });
    }
  };

  const handleToggleRoleStatus = () => {
    if (isRoleWithPermissions && "id" in _user && "status" in _user) {
      const roleId = _user.id;
      const currentStatus = _user.status;
      const newStatus = !currentStatus; // Toggle boolean status
      
      updateRoleStatus({ id: roleId, status: newStatus });
    }
  };

  const handleEditUser = () => {
    console.log("Edit user clicked for:", _user);
    setEditDialogOpen(true);
  };

  const handleViewDetails = () => {
    if (isUser && ("userId" in _user || "id" in _user)) {
      const userId = "userId" in _user ? _user.userId as string : _user.id as string;
      setSelectedUserId(userId);
      setUserDetailsDialogOpen(true);
    } else if (isRoleWithPermissions && "id" in _user) {
      // Navigate to role details page in the same window
      router.push(`/admin/users/roles-permissions/${_user.id}`);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreVertical className="h-4 w-4 text-[#989898]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={handleViewDetails}>
            <Eye className="mr-2 h-4 w-4" />
            View details
          </DropdownMenuItem>
          
          {isRoleWithPermissions && "id" in _user && canEditRole ? (
            <DropdownMenuItem asChild>
              <Link href={`/admin/users/edit-role/${_user.id}`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit role
              </Link>
            </DropdownMenuItem>
          ) : isUser && ("userId" in _user || "id" in _user) && canEditUser ? (
            <DropdownMenuItem onClick={handleEditUser}>
              <Edit className="mr-2 h-4 w-4" />
              Edit user
            </DropdownMenuItem>
          ) : isUser && ("userId" in _user || "id" in _user) && !canEditUser ? null : isRoleWithPermissions && "id" in _user && !canEditRole ? null : (
            <DropdownMenuItem>
              <Edit className="mr-2 h-4 w-4" />
              {isRole ? "Edit role" : "Edit user"}
            </DropdownMenuItem>
          )}
          
          {isUser && "status" in _user && !shouldDisableSelfModification && (
            <DropdownMenuItem 
              onClick={handleToggleStatus}
              disabled={isUpdatingStatus}
            >
              {isUpdatingStatus ? (
                <span>Updating...</span>
              ) : _user.status === "Active" ? (
                <>
                  <UserX className="mr-2 h-4 w-4" />
                  Deactivate
                </>
              ) : (
                <>
                  <UserCheck className="mr-2 h-4 w-4" />
                  Activate
                </>
              )}
            </DropdownMenuItem>
          )}

          {isRoleWithPermissions && "status" in _user && !isSystemRole && (
            <DropdownMenuItem 
              onClick={handleToggleRoleStatus}
              disabled={isUpdatingRoleStatus}
            >
              {isUpdatingRoleStatus ? (
                <span>Updating...</span>
              ) : _user.status === true ? (
                <>
                  <UserX className="mr-2 h-4 w-4" />
                  Inactive
                </>
              ) : (
                <>
                  <UserCheck className="mr-2 h-4 w-4" />
                  Active
                </>
              )}
            </DropdownMenuItem>
          )}
          
          {!isRole && !isRoleWithPermissions && (
            <DropdownMenuItem onClick={handleResetPasswordClick} disabled={isResettingPassword}>
              <Key className="mr-2 h-4 w-4" />
              {isResettingPassword ? "Resetting..." : "Reset password"}
            </DropdownMenuItem>
          )}
          
          {/* Delete user / role (hide for superadmin self or if no delete permission) */}
          {shouldDisableSelfModification && isUser ? null : isUser && ("userId" in _user || "id" in _user) && canDeleteUser ? (
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem 
                  className="text-red-600 focus:text-red-600"
                  onSelect={(e) => e.preventDefault()}
                  onClick={handleDeleteUserClick}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete user
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent className="sm:max-w-[425px]">
                <AlertDialogHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      </div>
                    </div>
                    <div>
                      <AlertDialogTitle className="text-lg font-semibold text-foreground">
                        Delete User
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground">
                        Are you sure you want to delete <span className="font-medium text-foreground">
                          {_user.fullName || _user.name || `${_user.firstName || ""} ${_user.lastName || ""}`.trim()}
                        </span>? This action cannot be undone and will permanently remove the user from the system.
                      </AlertDialogDescription>
                    </div>
                  </div>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-3">
                  <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDeleteUser}
                    className="bg-red-600 hover:bg-red-700 text-white"
                    disabled={isDeletingUser}
                  >
                    {isDeletingUser ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Deleting...
                      </>
                    ) : (
                      "Delete User"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : isRoleWithPermissions && "id" in _user && !isSystemRole && canDeleteRole ? (
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem 
                  className="text-red-600 focus:text-red-600"
                  onSelect={(e) => e.preventDefault()}
                  onClick={handleDeleteRoleClick}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete role
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent className="sm:max-w-[425px]">
                <AlertDialogHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      </div>
                    </div>
                    <div>
                      <AlertDialogTitle className="text-lg font-semibold text-foreground">
                        Delete Role
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground">
                        Are you sure you want to delete this role? This action cannot be undone and will permanently remove the role from the system.
                      </AlertDialogDescription>
                    </div>
                  </div>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-3">
                  <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDeleteRole}
                    className="bg-red-600 hover:bg-red-700 text-white"
                    disabled={isDeletingRole}
                  >
                    {isDeletingRole ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Deleting...
                      </>
                    ) : (
                      "Delete Role"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : !isSystemRole && isUser && ("userId" in _user || "id" in _user) && canDeleteUser ? (
            // Fallback delete option for users with permission check
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem 
                  className="text-red-600 focus:text-red-600"
                  onSelect={(e) => e.preventDefault()}
                  onClick={handleDeleteUserClick}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete user
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent className="sm:max-w-[425px]">
                <AlertDialogHeader>
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                        <AlertTriangle className="w-5 h-5 text-red-600" />
                      </div>
                    </div>
                    <div>
                      <AlertDialogTitle className="text-lg font-semibold text-foreground">
                        Delete User
                      </AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground">
                        Are you sure you want to delete <span className="font-medium text-foreground">
                          {_user.fullName || _user.name || `${_user.firstName || ""} ${_user.lastName || ""}`.trim()}
                        </span>? This action cannot be undone and will permanently remove the user from the system.
                      </AlertDialogDescription>
                    </div>
                  </div>
                </AlertDialogHeader>
                <AlertDialogFooter className="gap-3">
                  <AlertDialogCancel className="border-border text-foreground hover:bg-muted">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDeleteUser}
                    className="bg-red-600 hover:bg-red-700 text-white"
                    disabled={isDeletingUser}
                  >
                    {isDeletingUser ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Deleting...
                      </>
                    ) : (
                      "Delete User"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : !isSystemRole && isRole ? (
            // Fallback for roles (not users)
            <DropdownMenuItem 
              onClick={handleDeleteRole}
              disabled={isDeletingRole}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {isDeletingRole ? "Deleting..." : "Delete role"}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Reset Password Confirmation Dialog */}
      {isUser && ("userId" in _user || "id" in _user) && (
        <AlertDialog open={resetPasswordDialogOpen} onOpenChange={setResetPasswordDialogOpen}>
          <AlertDialogContent className="sm:max-w-[425px]">
            <AlertDialogHeader>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Key className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div>
                  <AlertDialogTitle className="text-lg font-semibold text-foreground">
                    Reset Password
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-muted-foreground">
                    Are you sure you want to reset the password for <span className="font-medium text-foreground">
                      {_user.fullName || _user.name || `${_user.firstName || ""} ${_user.lastName || ""}`.trim()}
                    </span>? A new password will be generated and sent to their email address.
                  </AlertDialogDescription>
                </div>
              </div>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-3">
              <AlertDialogCancel className="border-gray-300 text-gray-700 hover:bg-gray-50">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleResetPassword}
                className="bg-blue-600 hover:bg-blue-700 text-white"
                disabled={isResettingPassword}
              >
                {isResettingPassword ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Resetting...
                  </>
                ) : (
                  "Reset Password"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* Edit User Dialog */}
      {isUser && ("userId" in _user || "id" in _user) && (
        <EditUser 
          key={("userId" in _user ? _user.userId : _user.id) as string}
          user={_user as User} 
          open={editDialogOpen} 
          onOpenChange={setEditDialogOpen}
        />
      )}

      {/* User Details Dialog */}
      <UserDetailsDialog
        userId={selectedUserId}
        open={userDetailsDialogOpen}
        onOpenChange={setUserDetailsDialogOpen}
        user={isUser && selectedUserId && ("userId" in _user ? _user.userId : _user.id) === selectedUserId ? (_user as User) : undefined}
      />
    </>
  );
}
