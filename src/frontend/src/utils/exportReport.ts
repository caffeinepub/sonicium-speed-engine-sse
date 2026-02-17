import type { Report } from '../backend';

export function exportReportAsJSON(report: Report) {
  const data = {
    projectId: report.projectId,
    before: {
      loadTime: Number(report.before.loadTime),
      score: Number(report.before.score),
    },
    after: {
      loadTime: Number(report.after.loadTime),
      score: Number(report.after.score),
    },
    improvements: {
      loadTimeReduction: ((1 - Number(report.after.loadTime) / Number(report.before.loadTime)) * 100).toFixed(1) + '%',
      scoreImprovement: Number(report.after.score) - Number(report.before.score),
    },
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `report-${report.projectId}-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportReportAsCSV(report: Report) {
  const rows = [
    ['Metric', 'Before', 'After', 'Improvement'],
    [
      'Load Time (ms)',
      Number(report.before.loadTime).toString(),
      Number(report.after.loadTime).toString(),
      ((1 - Number(report.after.loadTime) / Number(report.before.loadTime)) * 100).toFixed(1) + '%',
    ],
    [
      'Performance Score',
      Number(report.before.score).toString(),
      Number(report.after.score).toString(),
      '+' + (Number(report.after.score) - Number(report.before.score)).toString(),
    ],
  ];

  const csv = rows.map((row) => row.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `report-${report.projectId}-${Date.now()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
