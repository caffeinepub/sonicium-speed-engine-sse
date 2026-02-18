import { useState } from 'react';
import { useListProjects, useListWPCredentialsByProject } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Plus, Database } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { Badge } from '../../components/ui/badge';
import CreateProjectDialog from './CreateProjectDialog';
import type { OptimizationStepState, Project } from '../../backend';

function ProjectCard({ project }: { project: Project }) {
  const navigate = useNavigate();
  const { data: wpCredentials = [] } = useListWPCredentialsByProject(project.id);

  // Check if connected via new WP_Credentials
  const hasNewCredentials = wpCredentials.length > 0;
  const isConnected = hasNewCredentials;

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => navigate({ to: `/projects/${project.id}` })}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <Database className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{project.name}</CardTitle>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Status</span>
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
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">WordPress</span>
          <span className={`font-medium ${isConnected ? 'text-green-600' : 'text-muted-foreground'}`}>
            {isConnected ? 'Connected' : 'Not connected'}
          </span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Steps</span>
          <span className="font-medium">{project.steps.length}</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ProjectsListPage() {
  const { data: projects = [], isLoading } = useListProjects();
  const navigate = useNavigate();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground mt-1">Manage your WordPress optimization projects</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">Loading projects...</div>
          </CardContent>
        </Card>
      ) : projects.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-muted p-4">
                  <Database className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">No projects yet</h3>
                <p className="text-sm text-muted-foreground mt-1">Create your first project to get started</p>
              </div>
              <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Create Project
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      <CreateProjectDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
    </div>
  );
}
