import { CheckCircle2, Circle, XCircle, Loader2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import type { WorkflowStep, OptimizationStepState } from '../../backend';

interface StepTimelineProps {
  steps: WorkflowStep[];
}

function getStepIcon(state: OptimizationStepState) {
  switch (state) {
    case 'succeeded':
      return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    case 'failed':
      return <XCircle className="h-5 w-5 text-destructive" />;
    case 'running':
      return <Loader2 className="h-5 w-5 text-primary animate-spin" />;
    default:
      return <Circle className="h-5 w-5 text-muted-foreground" />;
  }
}

function getStepBadgeVariant(state: OptimizationStepState): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (state) {
    case 'succeeded':
      return 'default';
    case 'running':
      return 'secondary';
    case 'failed':
      return 'destructive';
    default:
      return 'outline';
  }
}

function formatTimestamp(timestamp: string): string {
  const num = parseInt(timestamp, 10);
  if (isNaN(num)) return timestamp;
  const date = new Date(num / 1000000); // Convert nanoseconds to milliseconds
  return date.toLocaleTimeString();
}

export default function StepTimeline({ steps }: StepTimelineProps) {
  return (
    <div className="space-y-4">
      {steps.map((step, index) => (
        <div key={index} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-full border-2 border-border bg-background">
              {getStepIcon(step.state)}
            </div>
            {index < steps.length - 1 && <div className="w-0.5 h-12 bg-border mt-2" />}
          </div>
          <div className="flex-1 pb-8">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-foreground">{step.name}</h4>
              <Badge variant={getStepBadgeVariant(step.state)}>{step.state}</Badge>
            </div>
            {step.timeline.length > 0 && (
              <div className="text-sm text-muted-foreground space-y-1">
                {step.timeline.map(([timestamp, state], idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs">{formatTimestamp(timestamp)}</span>
                    <span>→</span>
                    <span className="capitalize">{state}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
