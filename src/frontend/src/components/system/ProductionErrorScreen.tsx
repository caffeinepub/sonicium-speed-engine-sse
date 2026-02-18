import { AlertCircle, RefreshCw, LogIn, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface ProductionErrorScreenProps {
  error: {
    code: string;
    message: string;
    userMessage: string;
  };
  onRetry?: () => void;
  onReLogin?: () => void;
}

export default function ProductionErrorScreen({ error, onRetry, onReLogin }: ProductionErrorScreenProps) {
  const getErrorDetails = () => {
    switch (error.code) {
      case 'MISSING_CANISTER_ID':
        return {
          title: 'Configuration Missing',
          description: 'The application is not properly configured. The backend canister ID is missing from the deployment configuration.',
          actions: [
            {
              label: 'Refresh Page',
              icon: RefreshCw,
              onClick: () => window.location.reload(),
              variant: 'default' as const,
            },
          ],
          adminNote: 'Deployment issue: Backend canister ID not found in environment. Verify that VITE_BACKEND_CANISTER_ID, CANISTER_ID_BACKEND, or BACKEND_CANISTER_ID is set during build. Check dfx deployment and environment variables.',
        };

      case 'MISSING_II_URL':
        return {
          title: 'Authentication Not Configured',
          description: 'Internet Identity authentication is not properly configured. The Internet Identity URL is missing from the deployment configuration.',
          actions: [
            {
              label: 'Refresh Page',
              icon: RefreshCw,
              onClick: () => window.location.reload(),
              variant: 'default' as const,
            },
          ],
          adminNote: 'Deployment issue: Internet Identity URL not found in environment. Set VITE_II_URL environment variable during build (e.g., "https://identity.ic0.app" for mainnet or local replica URL for development). Verify deployment configuration and rebuild the application.',
        };

      case 'CANISTER_NOT_FOUND':
        return {
          title: 'Backend Not Available',
          description: 'The backend service could not be found on the Internet Computer network. The application may not be properly deployed or the canister may have been removed.',
          actions: [
            {
              label: 'Refresh Page',
              icon: RefreshCw,
              onClick: () => window.location.reload(),
              variant: 'default' as const,
            },
          ],
          adminNote: 'Deployment issue: Backend canister not found on the network. Verify the canister ID is correct and the backend has been deployed with "dfx deploy backend --network ic". Check canister status with "dfx canister status backend --network ic".',
        };

      case 'NETWORK_ERROR':
        return {
          title: 'Connection Failed',
          description: 'Unable to connect to the Internet Computer network. This could be due to network issues, firewall restrictions, or the service being temporarily unavailable.',
          actions: [
            {
              label: 'Retry Connection',
              icon: RefreshCw,
              onClick: onRetry || (() => window.location.reload()),
              variant: 'default' as const,
            },
          ],
          adminNote: null,
        };

      case 'AUTH_FAILED':
      case 'UNAUTHORIZED':
        return {
          title: 'Authentication Required',
          description: 'Your session may have expired or authentication failed. Please log in again to continue using the application.',
          actions: [
            {
              label: 'Log In Again',
              icon: LogIn,
              onClick: onReLogin || (() => window.location.reload()),
              variant: 'default' as const,
            },
          ],
          adminNote: null,
        };

      case 'ACTOR_INIT_FAILED':
        return {
          title: 'Connection Error',
          description: 'Failed to establish a connection with the backend service. This may be a temporary issue.',
          actions: [
            {
              label: 'Refresh Page',
              icon: RefreshCw,
              onClick: () => window.location.reload(),
              variant: 'default' as const,
            },
          ],
          adminNote: `Technical details: ${error.message}`,
        };

      default:
        return {
          title: 'Application Error',
          description: error.userMessage || 'An unexpected error occurred. Please try refreshing the page.',
          actions: [
            {
              label: 'Refresh Page',
              icon: RefreshCw,
              onClick: () => window.location.reload(),
              variant: 'default' as const,
            },
          ],
          adminNote: `Technical details: ${error.message}`,
        };
    }
  };

  const details = getErrorDetails();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-full bg-destructive/10">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-2xl">{details.title}</CardTitle>
          </div>
          <CardDescription className="text-base">{details.description}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {details.adminNote && (
            <Alert>
              <Settings className="h-4 w-4" />
              <AlertTitle>Administrator Note</AlertTitle>
              <AlertDescription className="text-sm font-mono">{details.adminNote}</AlertDescription>
            </Alert>
          )}

          <div className="text-sm text-muted-foreground">
            <p className="font-medium mb-2">What you can do:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Try refreshing the page</li>
              <li>Check your internet connection</li>
              <li>Clear your browser cache and cookies</li>
              {error.code === 'AUTH_FAILED' && <li>Log out and log in again</li>}
              {(error.code === 'MISSING_CANISTER_ID' || error.code === 'CANISTER_NOT_FOUND' || error.code === 'MISSING_II_URL') && (
                <li>Contact the application administrator if the problem persists</li>
              )}
            </ul>
          </div>

          {error.code !== 'MISSING_CANISTER_ID' && error.code !== 'CANISTER_NOT_FOUND' && error.code !== 'MISSING_II_URL' && (
            <div className="text-xs text-muted-foreground pt-2 border-t">
              <p className="font-medium mb-1">Error Code: {error.code}</p>
              <p className="font-mono text-xs break-all">{error.message}</p>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex gap-2">
          {details.actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button key={index} onClick={action.onClick} variant={action.variant} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {action.label}
              </Button>
            );
          })}
        </CardFooter>
      </Card>
    </div>
  );
}
