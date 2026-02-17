import { useGetCallerUserProfile, useIsCallerAdmin, useListTenantUsers } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { User, Shield } from 'lucide-react';
import TenantUserManagement from '../../components/account/TenantUserManagement';
import { UserRole } from '../../backend';

export default function AccountSettingsPage() {
  const { data: userProfile, isLoading: profileLoading } = useGetCallerUserProfile();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();

  if (profileLoading || adminLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const roleLabel = isAdmin
    ? 'Admin'
    : userProfile?.role === UserRole.user
      ? 'User'
      : 'Guest';

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Account Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences</p>
      </div>

      {/* User Profile */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your account details</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {userProfile && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="font-medium">
                  {userProfile.firstName} {userProfile.lastName}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Role</span>
                <Badge variant={isAdmin ? 'default' : 'secondary'}>
                  {roleLabel}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Tenant ID</span>
                <span className="font-mono text-xs">{userProfile.tenantId}</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Admin Section */}
      {isAdmin && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Tenant Management</CardTitle>
                <CardDescription>Manage users in your tenant (Admin only)</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <TenantUserManagement />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
