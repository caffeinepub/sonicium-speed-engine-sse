import { useState } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProject, useGetProjectBackups, useAddBackup, useRestoreBackup } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { ArrowLeft, Plus, RotateCcw, Loader2, Database } from 'lucide-react';
import { BackupStatus } from '../../backend';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../components/ui/alert-dialog';

export default function BackupRestorePage() {
  const { projectId } = useParams({ strict: false }) as { projectId: string };
  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: backups = [], isLoading: backupsLoading } = useGetProjectBackups(projectId);
  const addBackup = useAddBackup();
  const restoreBackup = useRestoreBackup();
  const navigate = useNavigate();
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [selectedBackup, setSelectedBackup] = useState<bigint | null>(null);

  const handleCreateBackup = async () => {
    if (!projectId) return;

    try {
      await addBackup.mutateAsync({
        projectId,
        step: 'Manual backup',
        status: BackupStatus.completed,
      });
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  };

  const handleRestoreClick = (timestamp: bigint) => {
    setSelectedBackup(timestamp);
    setRestoreDialogOpen(true);
  };

  const handleRestoreConfirm = async () => {
    if (!projectId || !selectedBackup) return;

    try {
      await restoreBackup.mutateAsync({ projectId, timestamp: selectedBackup });
      setRestoreDialogOpen(false);
      setSelectedBackup(null);
    } catch (error) {
      console.error('Failed to restore backup:', error);
    }
  };

  if (projectLoading || backupsLoading) {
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
          <h1 className="text-3xl font-bold text-foreground">Backup & Restore</h1>
          <p className="text-muted-foreground mt-1">{project.name}</p>
        </div>
        <Button onClick={handleCreateBackup} disabled={addBackup.isPending} className="gap-2">
          {addBackup.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Create Backup
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Backup History</CardTitle>
          <CardDescription>Manage your WordPress site backups</CardDescription>
        </CardHeader>
        <CardContent>
          {backups.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="flex justify-center">
                <div className="rounded-full bg-muted p-4">
                  <Database className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-foreground">No backups yet</h3>
                <p className="text-sm text-muted-foreground mt-1">Create your first backup to get started</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {backups.map((backup, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <Database className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">{backup.step}</h4>
                      <p className="text-sm text-muted-foreground">
                        {backup.timestamp === BigInt(0)
                          ? 'Just now'
                          : new Date(Number(backup.timestamp)).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        backup.status === BackupStatus.completed
                          ? 'default'
                          : backup.status === BackupStatus.failed
                            ? 'destructive'
                            : 'secondary'
                      }
                    >
                      {backup.status}
                    </Badge>
                    {backup.status === BackupStatus.completed && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestoreClick(backup.timestamp)}
                        className="gap-2"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Restore
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={restoreDialogOpen} onOpenChange={setRestoreDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Backup</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to restore this backup? This will replace your current WordPress site with the
              backup data. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRestoreConfirm} disabled={restoreBackup.isPending}>
              {restoreBackup.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
