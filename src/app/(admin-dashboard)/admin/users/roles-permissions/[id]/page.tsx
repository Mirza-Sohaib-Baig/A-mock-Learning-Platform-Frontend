"use client";

import { useParams, useRouter } from "next/navigation";
import { useRoleById } from "@/hooks/use-roles";
import { RoleWithPermissions } from "@/types/permission";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "../../_components/status-badge";
import { Header } from "@/components/header";
import { 
  ArrowLeft, 
  Shield, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle,
  Loader2,
  AlertCircle
} from "lucide-react";
import { format } from "date-fns";
import { BackButton } from "@/app/(auth)/signup/_components/back-button";

export default function RoleDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const roleId = params.id as string;

  const { role, loading, error } = useRoleById(roleId);

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return "-";
    }
  };

  const formatDateTime = (dateString: string | undefined) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a");
    } catch {
      return "-";
    }
  };

  const getPermissionCount = (permissions: RoleWithPermissions['permissions']) => {
    let count = 0;
    Object.values(permissions).forEach((module) => {
      Object.values(module).forEach((func) => {
        Object.values(func).forEach((isEnabled) => {
          if (isEnabled) count++;
        });
      });
    });
    return count;
  };

  const renderPermissions = (permissions: RoleWithPermissions['permissions']) => {
    if (!permissions || Object.keys(permissions).length === 0) {
      return (
        <div className="text-center py-8 text-gray-500 dark:text-muted-foreground">
          <Shield className="h-12 w-12 mx-auto mb-4 text-gray-300 dark:text-muted-foreground" />
          <p>No permissions assigned to this role</p>
        </div>
      );
    }

    return Object.entries(permissions).map(([module, moduleData]) => (
      <div key={module} className="space-y-3">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-foreground capitalize">
          {module}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(moduleData).map(([functionName, functionData]) => (
            <div key={`${module}-${functionName}`} className="space-y-2">
              <h5 className="text-sm font-medium text-gray-700 dark:text-foreground/80 capitalize">
                {functionName}
              </h5>
              <div className="space-y-1">
                {Object.entries(functionData).map(([action, isEnabled]) => (
                  <div key={`${module}-${functionName}-${action}`} className="flex items-center gap-2">
                    {isEnabled ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-gray-300 dark:text-muted-foreground" />
                    )}
                    <span className={`text-sm ${isEnabled ? 'text-gray-900 dark:text-foreground' : 'text-gray-400 dark:text-muted-foreground'}`}>
                      {action}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <Separator className="my-4" />
      </div>
    ));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 dark:text-muted-foreground">Loading role details...</p>
        </div>
      </div>
    );
  }

  if (error || !role) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-2">Error Loading Role</h3>
          <p className="text-gray-600 dark:text-muted-foreground mb-4">
            {error ? "Failed to load role details. Please try again." : "Role not found."}
          </p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center gap-4">
          {/* <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="text-gray-600 dark:text-muted-foreground hover:text-gray-900 dark:hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Roles
          </Button> */}
          <BackButton />
          <div>
            <h5 className="font-semibold text-base text-foreground">Role Details</h5>
          </div>
        </div>
      </Header>
      <div className="p-6 bg-gray-50 dark:bg-background">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Role Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-600" />
                Role Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <Shield className="h-8 w-8 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-foreground">{role.name}</h3>
                  {role.description && (
                    <p className="text-gray-600 dark:text-muted-foreground mt-1">{role.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-3">
                    <StatusBadge status={role.status === true ? "Active" : "Inactive"} />
                    <Badge variant="outline" className="text-xs">
                      {getPermissionCount(role.permissions)} permissions
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Permissions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-600" />
                Permissions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {renderPermissions(role.permissions)}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* System Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">System Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-gray-500 dark:text-muted-foreground" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-muted-foreground">Created</p>
                  <p className="text-gray-900 dark:text-foreground">{formatDate(role.createdAt)}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-gray-500 dark:text-muted-foreground" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-muted-foreground">Last Updated</p>
                  <p className="text-gray-900 dark:text-foreground">{formatDateTime(role.updatedAt)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => router.push(`/admin/users/edit-role/${role.id}`)}
              >
                <Shield className="h-4 w-4 mr-2" />
                Edit Role
              </Button>
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    </>
  );
} 