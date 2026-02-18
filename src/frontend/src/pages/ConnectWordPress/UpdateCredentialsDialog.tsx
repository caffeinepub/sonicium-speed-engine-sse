import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../../components/ui/dialog';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { useSaveWPCredentials } from '../../hooks/useQueries';
import { Loader2, Info, CheckCircle2 } from 'lucide-react';
import type { WP_Credentials } from '../../backend';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { RadioGroup, RadioGroupItem } from '../../components/ui/radio-group';

interface UpdateCredentialsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  isUpdate?: boolean;
}

export default function UpdateCredentialsDialog({
  open,
  onOpenChange,
  projectId,
  isUpdate = false,
}: UpdateCredentialsDialogProps) {
  const saveWPCredentials = useSaveWPCredentials();
  const [connectionMethod, setConnectionMethod] = useState<'auto' | 'manual'>('auto');
  const [siteUrl, setSiteUrl] = useState('');
  const [username, setUsername] = useState('');
  const [applicationPassword, setApplicationPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const creds: WP_Credentials = {
      id: `wp-creds-${projectId}-${Date.now()}`,
      projectId,
      url: siteUrl,
      username,
      applicationPassword,
    };

    try {
      await saveWPCredentials.mutateAsync(creds);
      // Clear form
      setSiteUrl('');
      setUsername('');
      setApplicationPassword('');
      setConnectionMethod('auto');
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to save WordPress credentials:', error);
    }
  };

  const handleCancel = () => {
    setSiteUrl('');
    setUsername('');
    setApplicationPassword('');
    setConnectionMethod('auto');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isUpdate ? 'Update' : 'Connect'} WordPress Site</DialogTitle>
          <DialogDescription>
            Connect your WordPress site using a secure Application Password. All credentials are encrypted before storage.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Connection Method Selector */}
          <div className="space-y-3">
            <Label>Connection Method</Label>
            <RadioGroup value={connectionMethod} onValueChange={(value) => setConnectionMethod(value as 'auto' | 'manual')}>
              <div className="flex items-start space-x-3 rounded-lg border border-primary bg-primary/5 p-4">
                <RadioGroupItem value="auto" id="auto" className="mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor="auto" className="flex items-center gap-2 font-semibold cursor-pointer">
                    Auto Sync (Recommended)
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Secure connection using WordPress Application Password
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3 rounded-lg border p-4">
                <RadioGroupItem value="manual" id="manual" className="mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor="manual" className="font-semibold cursor-pointer">
                    Manual Connection
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Same secure method, for advanced users
                  </p>
                </div>
              </div>
            </RadioGroup>
          </div>

          {/* Application Password Guide */}
          {connectionMethod === 'auto' && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription className="text-sm">
                <strong>How to get your Application Password:</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  <li>Log in to your WordPress admin dashboard</li>
                  <li>Go to <strong>Users → Profile</strong></li>
                  <li>Scroll to <strong>Application Passwords</strong> section</li>
                  <li>Enter a name (e.g., "WP Optimizer") and click <strong>Add New</strong></li>
                  <li>Copy the generated password and paste it below</li>
                </ol>
              </AlertDescription>
            </Alert>
          )}

          {/* Connection Form Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="siteUrl">WordPress Site URL</Label>
              <Input
                id="siteUrl"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                placeholder="https://yoursite.com"
                required
                type="url"
              />
              <p className="text-xs text-muted-foreground">
                Enter your full WordPress site URL including https://
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">WordPress Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                required
              />
              <p className="text-xs text-muted-foreground">
                Your WordPress admin username
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="applicationPassword">Application Password</Label>
              <Input
                id="applicationPassword"
                type="password"
                value={applicationPassword}
                onChange={(e) => setApplicationPassword(e.target.value)}
                placeholder="xxxx xxxx xxxx xxxx xxxx xxxx"
                required
              />
              <p className="text-xs text-muted-foreground">
                The Application Password generated in WordPress (spaces are optional)
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={saveWPCredentials.isPending}>
              {saveWPCredentials.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isUpdate ? 'Update Connection' : 'Connect Site'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
