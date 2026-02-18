import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { MetricsComparison } from '../../utils/reportMetrics';

interface BeforeAfterMetricsTableProps {
  metrics: MetricsComparison;
}

export default function BeforeAfterMetricsTable({ metrics }: BeforeAfterMetricsTableProps) {
  const rows = [
    {
      label: 'Page Load Time',
      before: metrics.before.pageLoadTime,
      after: metrics.after.pageLoadTime,
      improvement: metrics.improvements.pageLoadTime,
      isPositive: metrics.improvements.pageLoadTime.startsWith('-'),
    },
    {
      label: 'Total Page Size',
      before: metrics.before.totalPageSize,
      after: metrics.after.totalPageSize,
      improvement: metrics.improvements.totalPageSize,
      isPositive: metrics.improvements.totalPageSize.startsWith('-'),
    },
    {
      label: 'Number of Requests',
      before: metrics.before.numRequests,
      after: metrics.after.numRequests,
      improvement: metrics.improvements.numRequests,
      isPositive: metrics.improvements.numRequests.startsWith('-'),
    },
    {
      label: 'Estimated LCP Improvement',
      before: '—',
      after: metrics.after.estimatedLcpImprovement,
      improvement: metrics.improvements.estimatedLcpImprovement,
      isPositive: true,
    },
    {
      label: 'Estimated CLS Improvement',
      before: '—',
      after: metrics.after.estimatedClsImprovement,
      improvement: metrics.improvements.estimatedClsImprovement,
      isPositive: true,
    },
  ];

  return (
    <div className="rounded-lg border border-border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="font-semibold text-foreground">Metric</TableHead>
            <TableHead className="font-semibold text-foreground text-right">Before</TableHead>
            <TableHead className="font-semibold text-foreground text-right">After</TableHead>
            <TableHead className="font-semibold text-foreground text-right">Improvement</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.label}>
              <TableCell className="font-medium">{row.label}</TableCell>
              <TableCell className="text-right text-muted-foreground">{row.before}</TableCell>
              <TableCell className="text-right font-semibold text-green-600 dark:text-green-500">
                {row.after}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  {row.isPositive ? (
                    <TrendingDown className="h-4 w-4 text-green-600 dark:text-green-500" />
                  ) : (
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span
                    className={
                      row.isPositive
                        ? 'font-semibold text-green-600 dark:text-green-500'
                        : 'text-muted-foreground'
                    }
                  >
                    {row.improvement}
                  </span>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
