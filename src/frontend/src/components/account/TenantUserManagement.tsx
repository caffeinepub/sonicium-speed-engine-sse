import { useListTenantUsers, useGetUserProfile } from '../../hooks/useQueries';
import { Users } from 'lucide-react';
import { Badge } from '../ui/badge';
import { UserRole } from '../../backend';

export default function TenantUserManagement() {
  const { data: tenantUsers = [], isLoading } = useListTenantUsers();

  if (isLoading) {
    return <div className="text-center py-6 text-muted-foreground">Loading users...</div>;
  }

  if (tenantUsers.length === 0) {
    return (
      <div className="text-center py-6 space-y-2">
        <div className="flex justify-center">
          <div className="rounded-full bg-muted p-3">
            <Users className="h-6 w-6 text-muted-foreground" />
          </div>
        </div>
        <p className="text-sm text-muted-foreground">No other users in your tenant</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tenantUsers.map((userPrincipal) => (
        <UserRow key={userPrincipal.toString()} userPrincipal={userPrincipal} />
      ))}
    </div>
  );
}

function UserRow({ userPrincipal }: { userPrincipal: any }) {
  const { data: profile } = useGetUserProfile(userPrincipal);

  if (!profile) {
    return (
      <div className="flex items-center justify-between p-3 rounded-lg border border-border">
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  const roleLabel = profile.role === UserRole.admin ? 'Admin' : profile.role === UserRole.user ? 'User' : 'Guest';
  const roleVariant = profile.role === UserRole.admin ? 'default' : 'secondary';

  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-border">
      <div>
        <div className="font-medium text-foreground">
          {profile.firstName} {profile.lastName}
        </div>
        <div className="text-xs text-muted-foreground font-mono">{userPrincipal.toString().slice(0, 20)}...</div>
      </div>
      <Badge variant={roleVariant}>{roleLabel}</Badge>
    </div>
  );
}
