import { AlertCircle } from 'lucide-react';

/**
 * Compact troubleshooting checklist for Internet Identity login issues.
 * Only shown when sign-in fails.
 */
export function IITroubleshootingChecklist() {
  return (
    <div className="rounded-lg border border-muted bg-muted/30 p-4 space-y-3">
      <div className="flex items-start gap-2">
        <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
        <div className="space-y-2 text-sm">
          <p className="font-medium text-foreground">Troubleshooting Tips:</p>
          <ul className="space-y-1.5 text-muted-foreground list-disc list-inside">
            <li>Allow popups for this site in your browser settings</li>
            <li>Do not close the Internet Identity window during authentication</li>
            <li>Complete any biometric or device authentication prompts</li>
            <li>Avoid pressing Back or Reload during the sign-in process</li>
            <li>Try disabling browser extensions that might block popups</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
