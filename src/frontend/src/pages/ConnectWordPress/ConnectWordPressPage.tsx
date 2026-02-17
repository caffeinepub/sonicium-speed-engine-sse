import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProject, useConnectWordPress } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { ArrowLeft, Loader2, CheckCircle2 } from 'lucide-react';
import UpdateCredentialsDialog from './UpdateCredentialsDialog';

export default function ConnectWordPressPage() {
  const { projectId } = useParams({ strict: false }) as { projectId: string };
  const { data: project, isLoading } = useGetProject(projectId);
  const connectWordPress = useConnectWordPress();
  const navigate = useNavigate();
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);

  const isConnected = !!project?.credentialsSnapshot;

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
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Database Username</span>
                <span className="font-mono">••••••••</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Database Password</span>
                <span className="font-mono">••••••••</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">FTP Username</span>
                <span className="font-mono">••••••••</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">FTP Password</span>
                <span className="font-mono">••••••••</span>
              </div>
            </div>
            <Button onClick={() => setUpdateDialogOpen(true)} variant="outline" className="w-full">
              Update Credentials
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>WordPress Connection</CardTitle>
            <CardDescription>
              Enter your WordPress credentials to enable optimization. All credentials are encrypted and stored
              securely.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setUpdateDialogOpen(true)} className="w-full">
              Connect WordPress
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
