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
import { useConnectWordPress } from '../../hooks/useQueries';
import { Loader2 } from 'lucide-react';
import type { WordpressCredentials } from '../../backend';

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
  const connectWordPress = useConnectWordPress();
  const [dbUsername, setDbUsername] = useState('');
  const [dbPassword, setDbPassword] = useState('');
  const [ftpUsername, setFtpUsername] = useState('');
  const [ftpPassword, setFtpPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const creds: WordpressCredentials = {
      dbUsername,
      dbPassword,
      ftpUsername,
      ftpPassword,
    };

    try {
      await connectWordPress.mutateAsync({ projectId, creds });
      // Clear form
      setDbUsername('');
      setDbPassword('');
      setFtpUsername('');
      setFtpPassword('');
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to connect WordPress:', error);
    }
  };

  const handleCancel = () => {
    setDbUsername('');
    setDbPassword('');
    setFtpUsername('');
    setFtpPassword('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isUpdate ? 'Update' : 'Connect'} WordPress Credentials</DialogTitle>
          <DialogDescription>
            Enter your WordPress database and FTP credentials. All data is encrypted before storage.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="dbUsername">Database Username</Label>
            <Input
              id="dbUsername"
              value={dbUsername}
              onChange={(e) => setDbUsername(e.target.value)}
              placeholder="wp_user"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="dbPassword">Database Password</Label>
            <Input
              id="dbPassword"
              type="password"
              value={dbPassword}
              onChange={(e) => setDbPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ftpUsername">FTP Username</Label>
            <Input
              id="ftpUsername"
              value={ftpUsername}
              onChange={(e) => setFtpUsername(e.target.value)}
              placeholder="ftp_user"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ftpPassword">FTP Password</Label>
            <Input
              id="ftpPassword"
              type="password"
              value={ftpPassword}
              onChange={(e) => setFtpPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={connectWordPress.isPending}>
              {connectWordPress.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isUpdate ? 'Update' : 'Connect'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
