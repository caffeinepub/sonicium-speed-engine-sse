import { useParams, useNavigate } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { useGetProject, useStartSafeOptimizationRun, useGetSafeOptimizationRun, useTriggerRollback } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { ArrowLeft, Play, Loader2, Undo2 } from 'lucide-react';
import StepTimeline from '../../components/progress/StepTimeline';
import RunProgressBar from '../../components/progress/RunProgressBar';
import RunLogPanel from '../../components/progress/RunLogPanel';
import RunDetailsPanel from '../../components/progress/RunDetailsPanel';
import RollbackBanner from '../../components/progress/RollbackBanner';
import CurrentStepDisplay from '../../components/progress/CurrentStepDisplay';
import RunOverallStatus from '../../components/progress/RunOverallStatus';
import AccessDeniedScreen from '../../components/auth/AccessDeniedScreen';

export default function OptimizationProgressPage() {
  const { projectId } = useParams({ strict: false }) as { projectId: string };
  const [runId, setRunId] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);
  
  const { data: project, isLoading: projectLoading, error: projectError } = useGetProject(projectId);
  const startRun = useStartSafeOptimizationRun();
  const triggerRollback = useTriggerRollback();
  const navigate = useNavigate();

  // Enable polling when we have an active run
  const { data: run, isLoading: runLoading } = useGetSafeOptimizationRun(runId || undefined, !!runId);

  // Check for authorization errors
  useEffect(() => {
    if (projectError) {
      const errorMessage = String(projectError);
      if (errorMessage.includes('Unauthorized') || errorMessage.includes('Access denied')) {
        setAccessDenied(true);
      }
    }
  }, [projectError]);

  const handleStartOptimization = async () => {
    if (!projectId) return;

    try {
      const newRunId = await startRun.mutateAsync(projectId);
      setRunId(newRunId);
    } catch (error) {
      console.error('Failed to start optimization:', error);
      const errorMessage = String(error);
      if (errorMessage.includes('Unauthorized') || errorMessage.includes('Access denied')) {
        setAccessDenied(true);
      }
    }
  };

  const handleRollback = async () => {
    if (!runId) return;

    try {
      await triggerRollback.mutateAsync(runId);
    } catch (error) {
      console.error('Failed to trigger rollback:', error);
    }
  };

  if (accessDenied) {
    return <AccessDeniedScreen />;
  }

  if (projectLoading) {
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

  const showRollbackButton = run && !run.result.rolledBack;

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: `/projects/${projectId}` })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground">Safe Optimization Engine</h1>
          <p className="text-muted-foreground mt-1">{project.name}</p>
        </div>
        {showRollbackButton && (
          <Button 
            variant="outline" 
            onClick={handleRollback} 
            disabled={triggerRollback.isPending}
            className="gap-2"
          >
            {triggerRollback.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Undo2 className="h-4 w-4" />
            )}
            Rollback
          </Button>
        )}
      </div>

      {run?.result.rolledBack && <RollbackBanner run={run} />}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Optimization Progress</CardTitle>
              <CardDescription>Track the 7-step safe optimization workflow for your WordPress site</CardDescription>
            </div>
            {!run && (
              <Button onClick={handleStartOptimization} disabled={startRun.isPending} className="gap-2">
                {startRun.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                Start Safe Optimization
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!run ? (
            <div className="text-center py-12 text-muted-foreground">
              No optimization run yet. Click "Start Safe Optimization" to begin the 7-step workflow.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CurrentStepDisplay run={run} />
                <RunOverallStatus run={run} />
              </div>
              <RunProgressBar run={run} />
              <StepTimeline steps={run.steps} />
            </div>
          )}
        </CardContent>
      </Card>

      {run && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RunLogPanel run={run} />
          <RunDetailsPanel run={run} />
        </div>
      )}
    </div>
  );
}
