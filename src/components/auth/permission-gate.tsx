"use client";

import { Permission } from "@/common/enums/role.enum";
import { usePermissions as usePermissionsHook } from "@/hooks/use-permissions";
import { ReactNode } from "react";

interface PermissionGateProps {
  children: ReactNode;
  permission: Permission | string;
  fallback?: ReactNode;
}

/**
 * Component that renders children only if user has required permission
 * Supports superadmin bypass via system.superadmin permission
 */
export function PermissionGate({ 
  children, 
  permission, 
  fallback = null
}: PermissionGateProps) {
  const { hasPermission } = usePermissionsHook();
  
  if (hasPermission(permission as string)) {
    return <>{children}</>;
  }
  
  return <>{fallback}</>;
}

interface MultiplePermissionGateProps {
  children: ReactNode;
  permissions: (Permission | string)[];
  fallback?: ReactNode;
  requireAll?: boolean; // If true, requires ALL permissions, otherwise ANY
}

/**
 * Component that renders children only if user has required permissions
 * Supports superadmin bypass via system.superadmin permission
 */
export function MultiplePermissionGate({ 
  children, 
  permissions, 
  fallback = null, 
  requireAll = false 
}: MultiplePermissionGateProps) {
  const { hasAnyPermission, hasAllPermissions } = usePermissionsHook();
  
  const hasRequiredPermissions = requireAll
    ? hasAllPermissions(permissions.map(p => p as string))
    : hasAnyPermission(permissions.map(p => p as string));
  
  if (hasRequiredPermissions) {
    return <>{children}</>;
  }
  
  return <>{fallback}</>;
}

/**
 * Utility function to get action buttons based on permissions
 */
export function getActionButtons(permissions: {
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canCreate: boolean;
}) {
  const buttons = [];
  
  if (permissions.canView) {
    buttons.push({ action: 'view', label: 'View', variant: 'outline' as const });
  }
  
  if (permissions.canEdit) {
    buttons.push({ action: 'edit', label: 'Edit', variant: 'default' as const });
  }
  
  if (permissions.canCreate) {
    buttons.push({ action: 'create', label: 'Create', variant: 'default' as const });
  }
  
  if (permissions.canDelete) {
    buttons.push({ action: 'delete', label: 'Delete', variant: 'destructive' as const });
  }
  
  return buttons;
}
