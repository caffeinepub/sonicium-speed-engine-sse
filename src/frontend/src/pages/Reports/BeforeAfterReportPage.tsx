import { useParams, useNavigate } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { useGetProject, useGetReport, useCreateReport } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { exportReportAsJSON, exportReportAsCSV } from '../../utils/exportReport';
import { exportReportPdf } from '../../utils/exportReportPdf';
import { normalizeReportMetrics } from '../../utils/reportMetrics';
import BeforeAfterMetricsTable from '../../components/reports/BeforeAfterMetricsTable';
import PerformanceComparisonChart from '../../components/reports/PerformanceComparisonChart';
import type { Metrics } from '../../backend';

export default function BeforeAfterReportPage() {
  const { projectId } = useParams({ strict: false }) as { projectId: string };
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: report, isLoading: reportLoading } = useGetReport(projectId);
  const createReport = useCreateReport();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleGenerateReport = async () => {
    if (!projectId) return;

    // Generate demo report with all requested metrics
    const before: Metrics = {
      pageLoadTime: BigInt(3500),
      totalPageSize: BigInt(2500000), // 2.5 MB
      numRequests: BigInt(85),
      estimatedLcpImprovement: 0.0,
      estimatedClsImprovement: 0.0,
    };

    const after: Metrics = {
      pageLoadTime: BigInt(1200),
      totalPageSize: BigInt(950000), // 950 KB
      numRequests: BigInt(42),
      estimatedLcpImprovement: 0.45, // 45% improvement
      estimatedClsImprovement: 0.62, // 62% improvement
    };

    try {
      await createReport.mutateAsync({ projectId, before, after });
    } catch (error) {
      console.error('Failed to generate report:', error);
    }
  };

  const handleExportPdf = async () => {
    if (!reportRef.current) return;

    setIsExportingPdf(true);
    try {
      await exportReportPdf(
        reportRef.current,
        `performance-report-${project?.name || projectId}-${Date.now()}.pdf`
      );
    } catch (error) {
      console.error('Failed to export PDF:', error);
    } finally {
      setIsExportingPdf(false);
    }
  };

  if (projectLoading || reportLoading) {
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

  const metrics = report ? normalizeReportMetrics(report) : null;

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-5xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: `/projects/${projectId}` })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground">Performance Report</h1>
          <p className="text-muted-foreground mt-1">{project.name}</p>
        </div>
        {report && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="gap-2"
            >
              <FileText className="h-4 w-4" />
              {isExportingPdf ? 'Generating...' : 'Download PDF'}
            </Button>
            <Button variant="outline" onClick={() => exportReportAsJSON(report)} className="gap-2">
              <Download className="h-4 w-4" />
              JSON
            </Button>
            <Button variant="outline" onClick={() => exportReportAsCSV(report)} className="gap-2">
              <Download className="h-4 w-4" />
              CSV
            </Button>
          </div>
        )}
      </div>

      {!report || !metrics ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-muted p-4">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">No report available</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Generate a report to see performance comparison
                </p>
              </div>
              <Button onClick={handleGenerateReport} disabled={createReport.isPending}>
                {createReport.isPending ? 'Generating...' : 'Generate Demo Report'}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div ref={reportRef} className="space-y-6 bg-background p-6 rounded-lg">
          {/* Report Header - for PDF */}
          <div className="border-b border-border pb-4">
            <h2 className="text-2xl font-bold text-foreground">Performance Comparison Report</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Project: {project.name} • Generated:{' '}
              {new Date(Number(report.time) / 1000000).toLocaleDateString()}
            </p>
          </div>

          {/* Metrics Table */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-foreground">Before vs After Metrics</h3>
            <BeforeAfterMetricsTable metrics={metrics} />
          </div>

          {/* Visual Comparison Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Visual Comparison</CardTitle>
              <CardDescription>Performance metrics before and after optimization</CardDescription>
            </CardHeader>
            <CardContent>
              <PerformanceComparisonChart metrics={metrics} />
            </CardContent>
          </Card>

          {/* Summary Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Core Web Vitals</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">LCP Improvement</span>
                  <span className="text-lg font-semibold text-green-600 dark:text-green-500">
                    {metrics.improvements.estimatedLcpImprovement}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">CLS Improvement</span>
                  <span className="text-lg font-semibold text-green-600 dark:text-green-500">
                    {metrics.improvements.estimatedClsImprovement}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Overall Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Load Time Reduction</span>
                  <span className="text-lg font-semibold text-green-600 dark:text-green-500">
                    {metrics.improvements.pageLoadTime}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Size Reduction</span>
                  <span className="text-lg font-semibold text-green-600 dark:text-green-500">
                    {metrics.improvements.totalPageSize}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
