import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProject, useListWPCredentialsByProject } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { ArrowLeft, CheckCircle2, Link2 } from 'lucide-react';
import UpdateCredentialsDialog from './UpdateCredentialsDialog';

export default function ConnectWordPressPage() {
  const { projectId } = useParams({ strict: false }) as { projectId: string };
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: wpCredentials = [], isLoading: credsLoading } = useListWPCredentialsByProject(projectId);
  const navigate = useNavigate();
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);

  // Check if connected via new WP_Credentials
  const hasNewCredentials = wpCredentials.length > 0;
  const isConnected = hasNewCredentials;
  const isLoading = projectLoading || credsLoading;

  // Get the first credential for display (if multiple exist, show the first one)
  const currentCredential = wpCredentials[0];

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-foreground">Project not found</h2>
          <Button onClick={() => navigate({ to: '/projects' })} className="mt-4">
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-2xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: `/projects/${projectId}` })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Connect WordPress</h1>
          <p className="text-muted-foreground mt-1">{project.name}</p>
        </div>
      </div>

      {isConnected ? (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
              <div>
                <CardTitle>WordPress Connected</CardTitle>
                <CardDescription>Your WordPress site is connected and ready for optimization</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 p-4 bg-muted/50 rounded-lg">
              {hasNewCredentials && currentCredential ? (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Site URL</span>
                    <span className="font-medium">{currentCredential.url}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Username</span>
                    <span className="font-medium">{currentCredential.username}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Application Password</span>
                    <span className="font-mono">••••••••••••••••</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Connection Type</span>
                    <span className="font-medium">Not Connected</span>
                  </div>
                </>
              )}
            </div>
            <Button onClick={() => setUpdateDialogOpen(true)} variant="outline" className="w-full">
              Update Connection
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Link2 className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Connect Your WordPress Site</CardTitle>
                <CardDescription>
                  Connect using your WordPress username and Application Password for secure, automatic synchronization
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                <strong>Why Application Password?</strong> It's a secure way to connect without sharing your main WordPress password.
              </p>
              <p>
                You can generate one in your WordPress admin under <strong>Users → Profile → Application Passwords</strong>.
              </p>
            </div>
            <Button onClick={() => setUpdateDialogOpen(true)} className="w-full">
              Connect WordPress Site
            </Button>
          </CardContent>
        </Card>
      )}

      <UpdateCredentialsDialog
        open={updateDialogOpen}
        onOpenChange={setUpdateDialogOpen}
        projectId={projectId}
        isUpdate={isConnected}
      />
    </div>
  );
}
