import { useListProjects, useListWPCredentialsByProject } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { FolderKanban, Zap, TrendingUp, Database } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { Badge } from '../../components/ui/badge';
import type { OptimizationStepState, Project } from '../../backend';

function ProjectListItem({ project }: { project: Project }) {
  const navigate = useNavigate();
  const { data: wpCredentials = [] } = useListWPCredentialsByProject(project.id);

  // Check if connected via new WP_Credentials
  const hasNewCredentials = wpCredentials.length > 0;
  const isConnected = hasNewCredentials;

  return (
    <div
      className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors cursor-pointer"
      onClick={() => navigate({ to: `/projects/${project.id}` })}
    >
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-primary/10 p-2">
          <Database className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h4 className="font-medium text-foreground">{project.name}</h4>
          <p className="text-sm text-muted-foreground">
            {isConnected ? 'Connected' : 'Not connected'}
          </p>
        </div>
      </div>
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
  );
}

export default function DashboardPage() {
  const { data: projects = [], isLoading } = useListProjects();
  const navigate = useNavigate();

  const activeProjects = projects.filter((p) => p.state === ('running' as OptimizationStepState));
  const completedProjects = projects.filter((p) => p.state === ('succeeded' as OptimizationStepState));

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome to Sonicium Speed Engine</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{projects.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Across your account</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Optimizations</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently running</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedProjects.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Successfully optimized</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>Your latest WordPress optimization projects</CardDescription>
            </div>
            <Button onClick={() => navigate({ to: '/projects' })}>View All</Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading projects...</div>
          ) : projects.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-muted p-4">
                  <FolderKanban className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">No projects yet</h3>
                <p className="text-sm text-muted-foreground mt-1">Create your first project to get started</p>
              </div>
              <Button onClick={() => navigate({ to: '/projects' })}>Create Project</Button>
            </div>
          ) : (
            <div className="space-y-3">
              {projects.slice(0, 5).map((project) => (
                <ProjectListItem key={project.id} project={project} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
