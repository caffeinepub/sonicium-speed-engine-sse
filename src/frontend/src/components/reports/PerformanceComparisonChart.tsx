import type { MetricsComparison } from '../../utils/reportMetrics';

interface PerformanceComparisonChartProps {
  metrics: MetricsComparison;
}

export default function PerformanceComparisonChart({ metrics }: PerformanceComparisonChartProps) {
  // Extract numeric values for visualization
  const parseValue = (str: string): number => {
    const num = parseFloat(str.replace(/[^0-9.]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  const data = [
    {
      label: 'Page Load Time',
      before: parseValue(metrics.before.pageLoadTime),
      after: parseValue(metrics.after.pageLoadTime),
      unit: 'ms',
    },
    {
      label: 'Total Page Size',
      before: parseValue(metrics.before.totalPageSize),
      after: parseValue(metrics.after.totalPageSize),
      unit: metrics.before.totalPageSize.includes('MB') ? 'MB' : 'KB',
    },
    {
      label: 'Number of Requests',
      before: parseValue(metrics.before.numRequests),
      after: parseValue(metrics.after.numRequests),
      unit: '',
    },
  ];

  return (
    <div className="space-y-6">
      {data.map((item) => {
        const maxValue = Math.max(item.before, item.after);
        const beforeWidth = maxValue > 0 ? (item.before / maxValue) * 100 : 0;
        const afterWidth = maxValue > 0 ? (item.after / maxValue) * 100 : 0;

        return (
          <div key={item.label} className="space-y-2">
            <div className="text-sm font-medium text-foreground">{item.label}</div>
            <div className="space-y-2">
              {/* Before Bar */}
              <div className="flex items-center gap-3">
                <div className="w-16 text-xs text-muted-foreground">Before</div>
                <div className="flex-1 h-8 bg-muted rounded-md overflow-hidden">
                  <div
                    className="h-full bg-gray-400 dark:bg-gray-600 flex items-center justify-end pr-2 transition-all duration-500"
                    style={{ width: `${beforeWidth}%` }}
                  >
                    {beforeWidth > 20 && (
                      <span className="text-xs font-semibold text-white">
                        {item.before}
                        {item.unit}
                      </span>
                    )}
                  </div>
                </div>
                {beforeWidth <= 20 && (
                  <span className="text-xs font-semibold text-muted-foreground w-20">
                    {item.before}
                    {item.unit}
                  </span>
                )}
              </div>

              {/* After Bar */}
              <div className="flex items-center gap-3">
                <div className="w-16 text-xs text-muted-foreground">After</div>
                <div className="flex-1 h-8 bg-muted rounded-md overflow-hidden">
                  <div
                    className="h-full bg-green-500 dark:bg-green-600 flex items-center justify-end pr-2 transition-all duration-500"
                    style={{ width: `${afterWidth}%` }}
                  >
                    {afterWidth > 20 && (
                      <span className="text-xs font-semibold text-white">
                        {item.after}
                        {item.unit}
                      </span>
                    )}
                  </div>
                </div>
                {afterWidth <= 20 && (
                  <span className="text-xs font-semibold text-green-600 dark:text-green-500 w-20">
                    {item.after}
                    {item.unit}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
