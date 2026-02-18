import { Card, CardContent } from '../ui/card';
import { Badge } from '../ui/badge';
import type { SafeOptimizationRun } from '../../backend';

interface CurrentStepDisplayProps {
  run: SafeOptimizationRun;
}

export default function CurrentStepDisplay({ run }: CurrentStepDisplayProps) {
  // Find the current step: prefer running, else most recent succeeded/failed
  const runningStep = run.steps.find((step) => step.state === 'running');
  
  let currentStep = runningStep;
  
  if (!currentStep) {
    // Find most recent succeeded or failed step by timeline
    const completedSteps = run.steps.filter(
      (step) => step.state === 'succeeded' || step.state === 'failed'
    );
    
    if (completedSteps.length > 0) {
      // Sort by most recent timeline entry
      currentStep = completedSteps.reduce((latest, step) => {
        const latestTime = latest.timeline.length > 0 
          ? Number(latest.timeline[latest.timeline.length - 1][0]) 
          : 0;
        const stepTime = step.timeline.length > 0 
          ? Number(step.timeline[step.timeline.length - 1][0]) 
          : 0;
        return stepTime > latestTime ? step : latest;
      });
    }
  }
  
  // Default to first step if no current step found
  const displayStep = currentStep || run.steps[0];
  const stepName = displayStep?.name || 'Connecting...';
  
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Current Step</p>
            <p className="text-lg font-semibold text-foreground">{stepName}</p>
          </div>
          {displayStep && (
            <Badge 
              variant={
                displayStep.state === 'running' ? 'default' :
                displayStep.state === 'succeeded' ? 'secondary' :
                displayStep.state === 'failed' ? 'destructive' :
                'outline'
              }
            >
              {displayStep.state}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
