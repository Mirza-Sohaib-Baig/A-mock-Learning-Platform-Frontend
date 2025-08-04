import { useState, useCallback } from "react";

interface ValidationErrors {
  roleName?: string;
}

interface UseRoleFormValidationProps {
  roleName: string;
}

export function useRoleFormValidation({ roleName }: UseRoleFormValidationProps) {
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

  const validateForm = useCallback((): boolean => {
    const roleNameError = validateRoleName(roleName);
    
    const newErrors: ValidationErrors = {};
    if (roleNameError) {
      newErrors.roleName = roleNameError;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [roleName, validateRoleName]);

  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  const clearRoleNameError = useCallback(() => {
    setErrors(prev => ({ ...prev, roleName: undefined }));
  }, []);

  return {
    errors,
    validateForm,
    validateRoleName,
    clearErrors,
    clearRoleNameError,
  };
} 