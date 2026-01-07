"use client";

import { Header } from "@/components/header";
import { useAuth } from "@/hooks/use-auth";
import { useUser } from "@/hooks/use-user";

export default function Dashboard() {
  const { whoamiUser } = useAuth();
  const { user } = useUser();

  // Get user's name for greeting
  const userName = user?.username || user?.email || "User";

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-lg text-foreground">
            Hello {userName} 👋
          </h5>
          <p className="text-muted-foreground text-sm">
            Welcome to your dashboard
          </p>
        </div>
      </Header>
      <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-6 border border-primary/20">
              <h2 className="text-2xl font-bold text-foreground mb-2">
                Welcome to Your Dashboard
              </h2>
              <p className="text-muted-foreground">
                Use the menu on the left to navigate to different sections based on your permissions.
              </p>
            </div>

            {/* Permissions Info */}
            {whoamiUser && whoamiUser.roles && whoamiUser.roles.length > 0 && (
              <div className="bg-card rounded-lg p-6 border border-border">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Your Roles & Permissions
                </h3>
                <div className="space-y-3">
                  {whoamiUser.roles.map((role) => (
                    <div key={role.id} className="flex items-start justify-between p-3 bg-muted/50 rounded-md">
                      <div>
                        <p className="font-medium text-foreground">{role.name}</p>
                        {role.permissions && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {Object.keys(role.permissions).length} permission modules
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-card rounded-lg p-6 border border-border hover:border-primary/50 transition-colors">
                <h4 className="font-semibold text-foreground mb-2">Navigate</h4>
                <p className="text-sm text-muted-foreground">
                  Use the sidebar menu to access different sections based on your permissions.
                </p>
              </div>
              <div className="bg-card rounded-lg p-6 border border-border hover:border-primary/50 transition-colors">
                <h4 className="font-semibold text-foreground mb-2">Your Access</h4>
                <p className="text-sm text-muted-foreground">
                  Menu items are dynamically generated based on your role permissions.
                </p>
              </div>
              <div className="bg-card rounded-lg p-6 border border-border hover:border-primary/50 transition-colors">
                <h4 className="font-semibold text-foreground mb-2">Need Help?</h4>
                <p className="text-sm text-muted-foreground">
                  Contact support if you need assistance with your account or permissions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

