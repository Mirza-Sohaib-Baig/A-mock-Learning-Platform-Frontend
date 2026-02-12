"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { useRouter } from "next/navigation";
import { WhoamiResponse } from "@/types/whoami";
import { getDashboardRouteFromWhoami } from "@/lib/whoami-permissions";

interface RoleSelectorProps {
  whoamiUser: WhoamiResponse | null;
}

// Helper to check if user has multiple roles from localStorage
const getHasMultipleRolesFromStorage = (): boolean => {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem('hasMultipleRoles');
  return stored === 'true';
};

// Helper to save multiple roles flag to localStorage
const saveHasMultipleRolesToStorage = (hasMultiple: boolean) => {
  if (typeof window === 'undefined') return;
  if (hasMultiple) {
    localStorage.setItem('hasMultipleRoles', 'true');
  } else {
    localStorage.removeItem('hasMultipleRoles');
  }
};

export function RoleSelector({ whoamiUser: propWhoamiUser }: RoleSelectorProps) {
  const router = useRouter();
  const { selectedRoleId, setSelectedRoleId } = useSidebar();
  const { whoamiUser: authWhoamiUser, isLoading, fetchUser } = useAuth();
  const [isChanging, setIsChanging] = useState(false);
  
  // Use prop whoamiUser if available, otherwise use from auth hook
  const whoamiUser = propWhoamiUser || authWhoamiUser;
  
  // Get multiple roles flag from localStorage (read fresh on each render to handle reloads)
  const hasMultipleRolesFromStorage = getHasMultipleRolesFromStorage();

  // Memoize roles check to prevent unnecessary re-renders
  const hasMultipleRoles = useMemo(() => {
    if (!whoamiUser || !whoamiUser.roles) {
      // If whoamiUser is null but we have the flag in storage, return true to keep showing
      return getHasMultipleRolesFromStorage();
    }
    const count = whoamiUser.roles.length;
    const hasMultiple = count > 1;
    // Save to localStorage when we detect multiple roles
    if (hasMultiple) {
      saveHasMultipleRolesToStorage(true);
    } else {
      saveHasMultipleRolesToStorage(false);
    }
    return hasMultiple;
  }, [whoamiUser]);

  // Get selected role - prefer localStorage, then state, then first role
  const selectedRole = useMemo(() => {
    if (!whoamiUser || !whoamiUser.roles || whoamiUser.roles.length === 0) return null;

    const storedRoleId = typeof window !== "undefined"
      ? localStorage.getItem("selectedRoleId")
      : null;
    const effectiveRoleId = storedRoleId || selectedRoleId;

    if (effectiveRoleId) {
      const role = whoamiUser.roles.find((r) => r.id === effectiveRoleId);
      if (role) return role;
    }

    // Fallback to first role
    return whoamiUser.roles[0];
  }, [whoamiUser, selectedRoleId]);

  // Update localStorage flag when whoamiUser changes
  useEffect(() => {
    if (whoamiUser && whoamiUser.roles) {
      const count = whoamiUser.roles.length;
      if (count > 1) {
        saveHasMultipleRolesToStorage(true);
      } else {
        saveHasMultipleRolesToStorage(false);
      }
    }
  }, [whoamiUser]);

  // NOTE: selectedRoleId validation is handled in AuthContext

  // Only show if user has multiple roles (for ALL roles, not just admin)
  // During loading, if we have the flag in localStorage, keep showing (prevent flicker)
  if (!whoamiUser) {
    // If we have multiple roles flag in storage, show placeholder (even if not loading)
    // Read fresh from localStorage to handle page reloads
    const hasMultipleFlag = getHasMultipleRolesFromStorage();
    if (hasMultipleFlag) {
      return (
        <div className="w-[140px] h-8 border border-gray-300 dark:border-border rounded-md flex items-center justify-center animate-pulse">
          <span className="text-xs text-gray-400">Loading...</span>
        </div>
      );
    }
    return null;
  }

  // Check if user actually has multiple roles (for ALL roles, not just admin)
  const actualRoleCount = whoamiUser?.roles?.length || 0;
  const shouldShow = actualRoleCount > 1;

  // If we have user data but not multiple roles, hide
  if (!shouldShow) {
    // Clear the flag if user doesn't have multiple roles
    saveHasMultipleRolesToStorage(false);
    return null;
  }

  // Ensure we have roles array
  if (!whoamiUser.roles || whoamiUser.roles.length === 0) {
    return null;
  }

  if (!selectedRole) {
    return null;
  }

  const handleRoleChange = async (newRoleId: string) => {
    if (isChanging || newRoleId === selectedRoleId || !whoamiUser) return;
    
    setIsChanging(true);
    
    // CRITICAL: Ensure the multiple roles flag is set BEFORE updating selectedRoleId
    // This ensures the flag persists across page reload
    if (whoamiUser.roles && whoamiUser.roles.length > 1) {
      saveHasMultipleRolesToStorage(true);
    }
    
    // Validate that newRoleId exists in current roles before proceeding
    const roleExists = whoamiUser.roles.some(r => r.id === newRoleId);
    if (!roleExists) {
      setIsChanging(false);
      return; // Role doesn't exist, abort change
    }
    
    // Persist selection before fetching whoami
    if (typeof window !== "undefined") {
      localStorage.setItem("hasMultipleRoles", "true");
      localStorage.setItem("selectedRoleId", newRoleId);
    }

    // Update selected role in state
    setSelectedRoleId(newRoleId);

    // Refresh whoami so permissions/menus update for the new role
    try {
      await fetchUser();
    } catch (error) {
      // Keep navigation even if whoami refresh fails
      console.error("Failed to refresh whoami after role change:", error);
    }

    // Get dashboard route for the selected role (pass the role ID)
    const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser, newRoleId) || "/home";

    router.push(dashboardRoute);
    setIsChanging(false);
  };

  return (
    <Select
      value={selectedRole.id}
      onValueChange={handleRoleChange}
      disabled={isChanging}
    >
      <SelectTrigger className="w-[140px] h-8 text-xs border-gray-300 dark:border-border">
        <SelectValue>
          {selectedRole.name || "Select Role"}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {whoamiUser.roles.map((role) => (
          <SelectItem key={role.id} value={role.id}>
            {role.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

