import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useUserById } from "@/hooks/use-users";
import { StatusBadge } from "./status-badge";
import { RoleBadge } from "./role-badge";
import { User } from "@/types/user";
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  Building, 
  Calendar, 
  Clock, 
  BookOpen,
  X,
  Loader2
} from "lucide-react";
import { format } from "date-fns";

interface UserDetailsDialogProps {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User; // Optional: pass user data directly if available (includes userOrganizations)
}

export function UserDetailsDialog({ userId, open, onOpenChange, user: providedUser }: UserDetailsDialogProps) {
  // Only fetch user if we don't have provided user data
  // This prevents 404 errors when org admins try to view users from other organizations
  // The backend /users/{id} endpoint may filter by organization, causing 404 for users outside org
  const shouldFetch = !providedUser && !!userId;
  const { user: fetchedUser, loading, error } = useUserById(shouldFetch ? (userId || "") : "", {
    enabled: shouldFetch, // Only fetch if no provided user and we have a userId
  });
  
  // Use provided user if available, otherwise use fetched user
  // This ensures we have userOrganizations if it was in the table data
  const user = providedUser || fetchedUser;
  
  // If we have a provided user, we don't need to show loading state
  const isLoading = !providedUser && loading;

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "Not available";
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return "Invalid date";
    }
  };

  const formatDateTime = (dateString: string | undefined) => {
    if (!dateString) return "Not available";
    try {
      return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a");
    } catch {
      return "Invalid date";
    }
  };

  if (isLoading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="text-muted-foreground">Loading user details...</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // Only show error if we don't have provided user and there's an error
  // If we have provided user, we can display it even if the fetch failed
  if (!providedUser && (error || (!user && !isLoading))) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <X className="h-6 w-6 text-red-600" />
              </div>
              <p className="text-muted-foreground">Failed to load user details</p>
              <Button 
                variant="outline" 
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // If we don't have user data at all, show error
  if (!user) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <X className="h-6 w-6 text-red-600" />
              </div>
              <p className="text-muted-foreground">User not found</p>
              <Button 
                variant="outline" 
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-blue-600" />
            User Details
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* User Header */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <UserIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-foreground">
                {user.fullName || user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim()}
              </h3>
              <p className="text-muted-foreground">{user.email}</p>
                                           <div className="flex items-center gap-2 mt-2">
                <StatusBadge status={typeof user.status === "number" ? (user.status === 1 ? "Active" : "Inactive") : user.status} />
                {(user.roleName || (user.roles && user.roles.length > 0)) && (
                  <RoleBadge role={user.roleName || user.roles![0].name} />
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Contact Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-foreground">Contact Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="text-foreground">{user.email}</p>
                </div>
              </div>
              {user.phoneNumber && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="text-foreground">{user.phoneNumber}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Work Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Work Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {user.department && (
                <div className="flex items-center gap-3">
                  <Building className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Department</p>
                    <p className="text-gray-900">{user.department}</p>
                  </div>
                </div>
              )}
              {(user.roleName || (user.roles && user.roles.length > 0)) && (
                <div className="flex items-center gap-3">
                  <UserIcon className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="text-gray-900">{user.roleName || user.roles![0].name}</p>
                  </div>
                </div>
              )}
              {user.joinDate && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Join Date</p>
                    <p className="text-gray-900">{formatDate(user.joinDate)}</p>
                  </div>
                </div>
              )}
              {user.assignedTier && (
                <div className="flex items-center gap-3">
                  <Badge variant="secondary" className="h-4 w-4 p-0 flex items-center justify-center">
                    <span className="text-xs">T</span>
                  </Badge>
                  <div>
                    <p className="text-sm text-gray-500">Assigned Tier</p>
                    <p className="text-gray-900">{user.assignedTier}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Activity Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">Activity Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <BookOpen className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Enrolled Courses</p>
                  <p className="text-gray-900">{user.enrolledCourses ?? 0}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-500">Last Active</p>
                  <p className="text-gray-900">{formatDateTime(user.lastActive)}</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* System Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-medium text-gray-900">System Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {user.createdAt && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Date Created</p>
                    <p className="text-gray-900">{formatDateTime(user.createdAt)}</p>
                  </div>
                </div>
              )}
              {user.updatedAt && (
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Last Updated</p>
                    <p className="text-gray-900">{formatDateTime(user.updatedAt)}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Roles Information */}
          {user.roles && user.roles.length > 0 && (
            <>
              <Separator />
              <div className="space-y-4">
                <h4 className="text-lg font-medium text-gray-900">Roles</h4>
                <div className="flex flex-wrap gap-2">
                  {user.roles.map((role, index) => (
                    <RoleBadge key={`${user.id}-role-${index}`} role={role.name} />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end pt-4">
          <Button onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
} 