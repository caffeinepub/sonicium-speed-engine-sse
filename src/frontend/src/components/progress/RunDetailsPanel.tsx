import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import type { SafeOptimizationRun } from '../../backend';

interface RunDetailsPanelProps {
  run: SafeOptimizationRun;
}

export default function RunDetailsPanel({ run }: RunDetailsPanelProps) {
  const { result } = run;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Optimization Details</CardTitle>
        <CardDescription>Configuration and outcomes of the safe optimization run</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-medium text-sm text-foreground mb-2">Image Optimization</h4>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Quality: 80-85% (maintain original dimensions)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Skip logos and hero sliders</span>
            </div>
            <div className="flex items-center gap-2">
              {result.webpImages > 0 ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span>WebP images converted: {Number(result.webpImages)}</span>
            </div>
            <div className="flex items-center gap-2">
              {result.imageResizingPerformed ? (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              )}
              <span>Image resizing: {result.imageResizingPerformed ? 'Performed (violation)' : 'Not performed'}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm text-foreground mb-2">CSS Optimization</h4>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              {result.criticalCssExtracted ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span>Critical CSS extracted</span>
            </div>
            <div className="flex items-center gap-2">
              {result.asyncCssLoaded ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span>Async CSS loading enabled</span>
            </div>
            <div className="flex items-center gap-2">
              {result.themeCssFilesOverwritten ? (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              )}
              <span>Theme CSS files: {result.themeCssFilesOverwritten ? 'Overwritten (violation)' : 'Not modified'}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm text-foreground mb-2">JavaScript Optimization</h4>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <span>Excluded: jQuery, Elementor core, WooCommerce checkout</span>
            </div>
            <div className="flex items-center gap-2">
              {result.jsFilesDelayed > 0 ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span>JS files delayed: {Number(result.jsFilesDelayed)}</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm text-foreground mb-2">Browser Caching</h4>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              {result.browserCaching ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span>Browser caching enabled</span>
            </div>
            <div className="flex items-center gap-2">
              {result.gzipEnabled ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span>Gzip compression</span>
            </div>
            <div className="flex items-center gap-2">
              {result.brotliEnabled ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-muted-foreground" />
              )}
              <span>Brotli compression</span>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-medium text-sm text-foreground mb-2">Validation & Safety</h4>
          <div className="space-y-1 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              {result.passedValidation ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-destructive" />
              )}
              <span>Validation: {result.passedValidation ? 'Passed' : 'Failed'}</span>
            </div>
            <div className="flex items-center gap-2">
              {result.layoutShift ? (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              )}
              <span>Layout shift: {result.layoutShift ? 'Detected' : 'None'}</span>
            </div>
            <div className="flex items-center gap-2">
              {result.coreFilesChanged ? (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              )}
              <span>Core files: {result.coreFilesChanged ? 'Modified (violation)' : 'Not modified'}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
