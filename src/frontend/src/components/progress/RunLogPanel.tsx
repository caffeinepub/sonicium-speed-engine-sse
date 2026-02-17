import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import type { SafeOptimizationRun, LogEntry } from '../../backend';

interface RunLogPanelProps {
  run: SafeOptimizationRun;
}

function formatLogTimestamp(timestamp: bigint): string {
  const date = new Date(Number(timestamp) / 1000000); // Convert nanoseconds to milliseconds
  return date.toLocaleString();
}

function getStatusBadgeVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  const lowerStatus = status.toLowerCase();
  if (lowerStatus.includes('success') || lowerStatus.includes('completed')) return 'default';
  if (lowerStatus.includes('error') || lowerStatus.includes('failed')) return 'destructive';
  if (lowerStatus.includes('running') || lowerStatus.includes('started')) return 'secondary';
  return 'outline';
}

export default function RunLogPanel({ run }: RunLogPanelProps) {
  // Sort logs by timestamp (chronological order)
  const sortedLogs = [...run.logEntries].sort((a, b) => {
    return Number(a.timestamp) - Number(b.timestamp);
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Optimization Logs</CardTitle>
        <CardDescription>Detailed log entries for each step of the optimization process</CardDescription>
      </CardHeader>
      <CardContent>
        {sortedLogs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No log entries yet</div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-3">
              {sortedLogs.map((log, index) => (
                <div key={index} className="border-l-2 border-border pl-4 py-2 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {log.step}
                    </Badge>
                    <Badge variant={getStatusBadgeVariant(log.status)} className="text-xs">
                      {log.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatLogTimestamp(log.timestamp)}</span>
                  </div>
                  <p className="text-sm text-foreground">{log.message}</p>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
