import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '../../components/ui/alert';
import { Loader2, Zap, AlertCircle, ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { getFriendlyLoginError } from '../../lib/iiLoginMessages';
import { usePopupBlockedGuidance } from '../../hooks/usePopupBlockedGuidance';
import { IITroubleshootingChecklist } from '../../components/auth/IITroubleshootingChecklist';

export default function AuthPage() {
  const { login, loginStatus, identity, loginError } = useInternetIdentity();
  const navigate = useNavigate();
  const { isPopupLikelyBlocked, startDetection, reset } = usePopupBlockedGuidance();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/dashboard' });
    }
  }, [identity, navigate]);

  // Reset popup guidance when login succeeds or identity is present
  useEffect(() => {
    if (identity || loginStatus === 'success') {
      reset();
    }
  }, [identity, loginStatus, reset]);

  const isLoggingIn = loginStatus === 'logging-in';
  const isLoginError = loginStatus === 'loginError';

  const handleLogin = async () => {
    reset(); // Clear any previous popup guidance
    startDetection(); // Start detecting popup blocking
    try {
      await login();
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const friendlyError = isLoginError ? getFriendlyLoginError(loginError?.message) : null;

  const handleOpenII = () => {
    const iiUrl = process.env.II_URL || 'https://identity.ic0.app';
    window.open(iiUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-4">
              <Zap className="h-10 w-10 text-primary" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl">Sonicium Speed Engine</CardTitle>
            <CardDescription className="mt-2">
              Safe WordPress speed optimization without plugin installation
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoginError && friendlyError && (
            <>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>{friendlyError.title}</AlertTitle>
                <AlertDescription>{friendlyError.message}</AlertDescription>
              </Alert>
              <IITroubleshootingChecklist />
            </>
          )}

          {isPopupLikelyBlocked && !isLoginError && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Popup May Be Blocked</AlertTitle>
              <AlertDescription className="space-y-3">
                <p>
                  The sign-in window may have been blocked by your browser. Please allow popups for
                  this site and try again.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleOpenII}
                  className="w-full"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open Internet Identity in New Tab
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <Button onClick={handleLogin} disabled={isLoggingIn} className="w-full h-11" size="lg">
            {isLoggingIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoggingIn ? 'Signing in...' : isLoginError ? 'Try Again' : 'Sign in with Internet Identity'}
          </Button>

          <div className="space-y-2 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              This application uses Internet Identity for secure authentication.
            </p>
            <p className="text-xs text-muted-foreground text-center">
              Email/Password and Google OAuth are not available in this version.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
