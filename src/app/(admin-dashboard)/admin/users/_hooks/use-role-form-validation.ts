import { useState, useCallback } from "react";

interface ValidationErrors {
  roleName?: string;
  baseRoleId?: string;
  organizationId?: string;
}

interface UseRoleFormValidationProps {
  roleName: string;
  baseRoleIds?: string[];
  organizationId?: string;
  mode?: "create" | "edit";
  isSuperadmin?: boolean;
}

export function useRoleFormValidation({ 
  roleName, 
  baseRoleIds = [], 
  organizationId = "",
  mode = "create",
  isSuperadmin = false,
}: UseRoleFormValidationProps) {
  const [errors, setErrors] = useState<ValidationErrors>({});

  const validateRoleName = useCallback((name: string): string | undefined => {
    if (!name.trim()) {
      return "Role name is required";
    }
    
    if (name.trim().length < 2) {
      return "Role name must be at least 2 characters long";
    }
    
    if (name.trim().length > 50) {
      return "Role name must be less than 50 characters";
    }
    
    // Check for valid characters (alphanumeric, spaces, hyphens, underscores)
    const validNameRegex = /^[a-zA-Z0-9\s\-_]+$/;
    if (!validNameRegex.test(name.trim())) {
      return "Role name can only contain letters, numbers, spaces, hyphens, and underscores";
    }
    
    return undefined;
  }, []);

  const validateBaseRole = useCallback((ids: string[], isCreateMode: boolean): string | undefined => {
    // Base role is only required in create mode
    if (isCreateMode && (!ids || ids.length === 0)) {
      return "Base role is required";
    }
    return undefined;
  }, []);

  const validateOrganization = useCallback((id: string, isCreateMode: boolean, isSuperAdmin: boolean): string | undefined => {
    // Organization is required for superadmin in both create and edit mode
    if (isSuperAdmin && !id.trim()) {
      return "Organization is required";
    }
    return undefined;
  }, []);

  const validateForm = useCallback((): boolean => {
    const roleNameError = validateRoleName(roleName);
    const baseRoleError = mode === "create" ? validateBaseRole(baseRoleIds, true) : undefined;
    const organizationError = validateOrganization(organizationId, mode === "create", isSuperadmin);
    
    const newErrors: ValidationErrors = {};
    if (roleNameError) {
      newErrors.roleName = roleNameError;
    }
    if (baseRoleError) {
      newErrors.baseRoleId = baseRoleError;
    }
    if (organizationError) {
      newErrors.organizationId = organizationError;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [roleName, baseRoleIds, organizationId, mode, isSuperadmin, validateRoleName, validateBaseRole, validateOrganization]);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearRoleNameError = useCallback(() => {
    setErrors(prev => ({ ...prev, roleName: undefined }));
  }, []);

  const clearBaseRoleError = useCallback(() => {
    setErrors(prev => ({ ...prev, baseRoleId: undefined }));
  }, []);

  const clearOrganizationError = useCallback(() => {
    setErrors(prev => ({ ...prev, organizationId: undefined }));
  }, []);

  return {
    errors,
    validateForm,
    validateRoleName,
    validateBaseRole,
    validateOrganization,
    clearErrors,
    clearRoleNameError,
    clearBaseRoleError,
    clearOrganizationError,
  };
} 