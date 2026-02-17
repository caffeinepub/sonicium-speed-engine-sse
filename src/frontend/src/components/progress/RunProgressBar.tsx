import { Progress } from '../ui/progress';
import type { SafeOptimizationRun } from '../../backend';

interface RunProgressBarProps {
  run: SafeOptimizationRun;
}

export default function RunProgressBar({ run }: RunProgressBarProps) {
  const totalSteps = run.steps.length;
  const succeededSteps = run.steps.filter((step) => step.state === 'succeeded').length;
  const percentage = totalSteps > 0 ? Math.round((succeededSteps / totalSteps) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground">Overall Progress</span>
        <span className="text-muted-foreground">
          {succeededSteps} of {totalSteps} steps completed ({percentage}%)
        </span>
      </div>
      <Progress value={percentage} className="h-2" />
    </div>
  );
}
