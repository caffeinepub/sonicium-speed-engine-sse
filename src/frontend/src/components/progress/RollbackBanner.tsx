import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { AlertTriangle } from 'lucide-react';
import type { SafeOptimizationRun } from '../../backend';

interface RollbackBannerProps {
  run: SafeOptimizationRun;
}

function formatBackupTimestamp(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1000000); // Convert nanoseconds to milliseconds
  return date.toLocaleString();
}

export default function RollbackBanner({ run }: RollbackBannerProps) {
  if (!run.result.rolledBack) return null;

  // Find backup-related log entry
  const backupLog = run.logEntries.find((log) => log.step.toLowerCase().includes('backup'));
  const backupTimestamp = backupLog ? formatBackupTimestamp(backupLog.timestamp) : 'Unknown';

  return (
    <Alert variant="destructive">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>Rollback Triggered</AlertTitle>
      <AlertDescription>
        {run.result.layoutShift
          ? 'Layout shift was detected during validation. The optimization has been rolled back to preserve your site structure.'
          : 'The optimization was rolled back due to validation failure.'}
        <div className="mt-2 text-sm">
          <strong>Backup reference:</strong> {backupTimestamp}
        </div>
      </AlertDescription>
    </Alert>
  );
}
