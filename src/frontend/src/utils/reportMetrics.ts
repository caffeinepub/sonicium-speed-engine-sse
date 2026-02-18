import type { Report, Metrics } from '../backend';

export interface DisplayMetrics {
  pageLoadTime: string;
  totalPageSize: string;
  numRequests: string;
  estimatedLcpImprovement: string;
  estimatedClsImprovement: string;
}

export interface MetricsComparison {
  before: DisplayMetrics;
  after: DisplayMetrics;
  improvements: {
    pageLoadTime: string;
    totalPageSize: string;
    numRequests: string;
    estimatedLcpImprovement: string;
    estimatedClsImprovement: string;
  };
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

function formatTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

function formatMetrics(metrics: Metrics): DisplayMetrics {
  return {
    pageLoadTime: formatTime(Number(metrics.pageLoadTime)),
    totalPageSize: formatBytes(Number(metrics.totalPageSize)),
    numRequests: Number(metrics.numRequests).toString(),
    estimatedLcpImprovement: formatPercentage(metrics.estimatedLcpImprovement),
    estimatedClsImprovement: formatPercentage(metrics.estimatedClsImprovement),
  };
}

export function normalizeReportMetrics(report: Report): MetricsComparison {
  const before = formatMetrics(report.before);
  const after = formatMetrics(report.after);

  const pageLoadTimeReduction =
    ((Number(report.before.pageLoadTime) - Number(report.after.pageLoadTime)) /
      Number(report.before.pageLoadTime)) *
    100;

  const pageSizeReduction =
    ((Number(report.before.totalPageSize) - Number(report.after.totalPageSize)) /
      Number(report.before.totalPageSize)) *
    100;

  const requestsReduction =
    ((Number(report.before.numRequests) - Number(report.after.numRequests)) /
      Number(report.before.numRequests)) *
    100;

  return {
    before,
    after,
    improvements: {
      pageLoadTime: pageLoadTimeReduction > 0 ? `-${pageLoadTimeReduction.toFixed(1)}%` : '0%',
      totalPageSize: pageSizeReduction > 0 ? `-${pageSizeReduction.toFixed(1)}%` : '0%',
      numRequests: requestsReduction > 0 ? `-${requestsReduction.toFixed(1)}%` : '0%',
      estimatedLcpImprovement: formatPercentage(report.after.estimatedLcpImprovement),
      estimatedClsImprovement: formatPercentage(report.after.estimatedClsImprovement),
    },
  };
}
