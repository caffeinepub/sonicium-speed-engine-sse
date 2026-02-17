import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProject, useGetReport, useCreateReport } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { ArrowLeft, Download, TrendingUp, TrendingDown } from 'lucide-react';
import { exportReportAsJSON, exportReportAsCSV } from '../../utils/exportReport';

export default function BeforeAfterReportPage() {
  const { projectId } = useParams({ strict: false }) as { projectId: string };
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: report, isLoading: reportLoading } = useGetReport(projectId);
  const createReport = useCreateReport();
  const navigate = useNavigate();

  const handleGenerateReport = async () => {
    if (!projectId) return;

    // Generate demo report
    const before = {
      loadTime: BigInt(3500),
      score: BigInt(45),
    };
    const after = {
      loadTime: BigInt(1200),
      score: BigInt(92),
    };

    try {
      await createReport.mutateAsync({ projectId, before, after });
    } catch (error) {
      console.error('Failed to generate report:', error);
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

  return (
    <div className="container mx-auto p-6 space-y-6 max-w-4xl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: `/projects/${projectId}` })}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground">Before/After Report</h1>
          <p className="text-muted-foreground mt-1">{project.name}</p>
        </div>
        {report && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => exportReportAsJSON(report)} className="gap-2">
              <Download className="h-4 w-4" />
              Export JSON
            </Button>
            <Button variant="outline" onClick={() => exportReportAsCSV(report)} className="gap-2">
              <Download className="h-4 w-4" />
              Export CSV
            </Button>
          </div>
        )}
      </div>

      {!report ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-muted p-4">
                  <TrendingUp className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">No report available</h3>
                <p className="text-sm text-muted-foreground mt-1">Generate a report to see performance comparison</p>
              </div>
              <Button onClick={handleGenerateReport} disabled={createReport.isPending}>
                Generate Demo Report
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Before Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Before Optimization</CardTitle>
              <CardDescription>Initial performance metrics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Load Time</span>
                  <span className="text-2xl font-bold text-foreground">{Number(report.before.loadTime)}ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Performance Score</span>
                  <span className="text-2xl font-bold text-foreground">{Number(report.before.score)}/100</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* After Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">After Optimization</CardTitle>
              <CardDescription>Improved performance metrics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Load Time</span>
                  <span className="text-2xl font-bold text-green-600">{Number(report.after.loadTime)}ms</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Performance Score</span>
                  <span className="text-2xl font-bold text-green-600">{Number(report.after.score)}/100</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Improvements */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Performance Improvements</CardTitle>
              <CardDescription>Summary of optimization results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-green-50 dark:bg-green-950/20">
                  <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-3">
                    <TrendingDown className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Load Time Reduced</div>
                    <div className="text-2xl font-bold text-green-600">
                      {((1 - Number(report.after.loadTime) / Number(report.before.loadTime)) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-lg bg-green-50 dark:bg-green-950/20">
                  <div className="rounded-full bg-green-100 dark:bg-green-900/30 p-3">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Score Improved</div>
                    <div className="text-2xl font-bold text-green-600">
                      +{Number(report.after.score) - Number(report.before.score)} points
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
