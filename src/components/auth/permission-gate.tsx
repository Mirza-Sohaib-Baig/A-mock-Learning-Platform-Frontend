"use client";

import { Permission } from "@/common/enums/role.enum";
import { useAuth } from "@/hooks/use-auth";
import { ReactNode } from "react";

interface PermissionGateProps {
  children: ReactNode;
  permission: Permission;
  fallback?: ReactNode;
  requireAll?: boolean; // If true, requires ALL permissions, otherwise ANY
}

/**
 * Component that renders children only if user has required permission
 */
export function PermissionGate({ 
  children, 
  permission, 
  fallback = null, 
  requireAll = false 
}: PermissionGateProps) {
  const { hasPermission } = useAuth();
  
  if (hasPermission(permission)) {
    return <>{children}</>;
  }
  
  return <>{fallback}</>;
}

interface MultiplePermissionGateProps {
  children: ReactNode;
  permissions: Permission[];
  fallback?: ReactNode;
  requireAll?: boolean; // If true, requires ALL permissions, otherwise ANY
}

/**
 * Component that renders children only if user has required permissions
 */
export function MultiplePermissionGate({ 
  children, 
  permissions, 
  fallback = null, 
  requireAll = false 
}: MultiplePermissionGateProps) {
  const { hasPermission } = useAuth();
  
  const hasRequiredPermissions = requireAll
    ? permissions.every(permission => hasPermission(permission))
    : permissions.some(permission => hasPermission(permission));
  
  if (hasRequiredPermissions) {
    return <>{children}</>;
  }
  
  return <>{fallback}</>;
}

/**
 * Hook to get permission status for a specific action
 */
export function usePermissions() {
  const { hasPermission } = useAuth();
  
  return {
    hasPermission,
    canView: (permission: Permission) => hasPermission(permission),
    canEdit: (permission: Permission) => hasPermission(permission),
    canDelete: (permission: Permission) => hasPermission(permission),
    canCreate: (permission: Permission) => hasPermission(permission),
  };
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
