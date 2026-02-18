import type { Report } from '../backend';
import { normalizeReportMetrics } from './reportMetrics';

export function exportReportAsJSON(report: Report) {
  const metrics = normalizeReportMetrics(report);

  const data = {
    projectId: report.projectId,
    generatedAt: new Date(Number(report.time) / 1000000).toISOString(),
    before: {
      pageLoadTime: metrics.before.pageLoadTime,
      totalPageSize: metrics.before.totalPageSize,
      numRequests: metrics.before.numRequests,
      estimatedLcpImprovement: metrics.before.estimatedLcpImprovement,
      estimatedClsImprovement: metrics.before.estimatedClsImprovement,
    },
    after: {
      pageLoadTime: metrics.after.pageLoadTime,
      totalPageSize: metrics.after.totalPageSize,
      numRequests: metrics.after.numRequests,
      estimatedLcpImprovement: metrics.after.estimatedLcpImprovement,
      estimatedClsImprovement: metrics.after.estimatedClsImprovement,
    },
    improvements: metrics.improvements,
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `performance-report-${report.projectId}-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportReportAsCSV(report: Report) {
  const metrics = normalizeReportMetrics(report);

  const rows = [
    ['Metric', 'Before', 'After', 'Improvement'],
    [
      'Page Load Time',
      metrics.before.pageLoadTime,
      metrics.after.pageLoadTime,
      metrics.improvements.pageLoadTime,
    ],
    [
      'Total Page Size',
      metrics.before.totalPageSize,
      metrics.after.totalPageSize,
      metrics.improvements.totalPageSize,
    ],
    [
      'Number of Requests',
      metrics.before.numRequests,
      metrics.after.numRequests,
      metrics.improvements.numRequests,
    ],
    [
      'Estimated LCP Improvement',
      '—',
      metrics.after.estimatedLcpImprovement,
      metrics.improvements.estimatedLcpImprovement,
    ],
    [
      'Estimated CLS Improvement',
      '—',
      metrics.after.estimatedClsImprovement,
      metrics.improvements.estimatedClsImprovement,
    ],
  ];

  const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `performance-report-${report.projectId}-${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
