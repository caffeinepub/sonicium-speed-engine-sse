import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import type { SafeOptimizationRun } from '../../backend';

interface RunOverallStatusProps {
  run: SafeOptimizationRun;
}

export default function RunOverallStatus({ run }: RunOverallStatusProps) {
  // Determine overall status from steps
  const hasFailed = run.steps.some((step) => step.state === 'failed');
  const allSucceeded = run.steps.every((step) => step.state === 'succeeded');
  const hasActiveSteps = run.steps.some((step) => step.state === 'queued' || step.state === 'running');
  
  let status: 'success' | 'failed' | 'in-progress';
  let statusLabel: string;
  let icon: React.ReactNode;
  let variant: 'default' | 'secondary' | 'destructive';
  
  if (hasFailed) {
    status = 'failed';
    statusLabel = 'Failed';
    icon = <XCircle className="h-5 w-5" />;
    variant = 'destructive';
  } else if (allSucceeded) {
    status = 'success';
    statusLabel = 'Success';
    icon = <CheckCircle2 className="h-5 w-5" />;
    variant = 'secondary';
  } else {
    status = 'in-progress';
    statusLabel = 'In Progress';
    icon = <Loader2 className="h-5 w-5 animate-spin" />;
    variant = 'default';
  }
  
  return (
    <Card className={
      status === 'success' ? 'border-green-500/20 bg-green-500/5' :
      status === 'failed' ? 'border-destructive/20 bg-destructive/5' :
      'border-primary/20 bg-primary/5'
    }>
      <CardContent className="py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Overall Status</p>
            <div className="flex items-center gap-2">
              {icon}
              <p className="text-lg font-semibold text-foreground">{statusLabel}</p>
            </div>
          </div>
          <Badge variant={variant}>
            {status === 'in-progress' ? 'Running' : statusLabel}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
