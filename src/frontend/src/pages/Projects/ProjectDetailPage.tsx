import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProject, useListWPCredentialsByProject } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ArrowLeft, Link2, Zap, FileBarChart, Database } from 'lucide-react';
import type { OptimizationStepState } from '../../backend';

export default function ProjectDetailPage() {
  const { projectId } = useParams({ strict: false }) as { projectId: string };
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: wpCredentials = [], isLoading: credsLoading } = useListWPCredentialsByProject(projectId);
  const navigate = useNavigate();

  // Check if connected via new WP_Credentials
  const hasNewCredentials = wpCredentials.length > 0;
  const isConnected = hasNewCredentials;
  const isLoading = projectLoading || credsLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12 text-muted-foreground">Loading project...</div>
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
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: '/projects' })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{project.name}</h1>
          <p className="text-muted-foreground mt-1">Project details and actions</p>
        </div>
      </div>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <CardTitle>Project Status</CardTitle>
          <CardDescription>Current state and connection information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Optimization Status</span>
            <Badge
              variant={
                project.state === ('succeeded' as OptimizationStepState)
                  ? 'default'
                  : project.state === ('running' as OptimizationStepState)
                    ? 'secondary'
                    : 'outline'
              }
            >
              {project.state}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">WordPress Connection</span>
            <span className="text-sm font-medium">{isConnected ? 'Connected' : 'Not connected'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Optimization Steps</span>
            <span className="text-sm font-medium">{project.steps.length} steps</span>
          </div>
        </CardContent>
      </Card>

      {/* Actions Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate({ to: `/projects/${projectId}/connect` })}
        >
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Link2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Connect WordPress</CardTitle>
                <CardDescription>Configure WordPress connection</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate({ to: `/projects/${projectId}/optimization` })}
        >
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Optimization Progress</CardTitle>
                <CardDescription>View optimization steps</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate({ to: `/projects/${projectId}/report` })}
        >
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <FileBarChart className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Before/After Report</CardTitle>
                <CardDescription>View performance comparison</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate({ to: `/projects/${projectId}/backups` })}
        >
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <Database className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">Backup & Restore</CardTitle>
                <CardDescription>Manage site backups</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
