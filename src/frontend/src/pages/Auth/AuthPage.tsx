import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Loader2, Zap } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';

export default function AuthPage() {
  const { login, loginStatus, identity } = useInternetIdentity();
  const navigate = useNavigate();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/dashboard' });
    }
  }, [identity, navigate]);

  const isLoggingIn = loginStatus === 'logging-in';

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
          <Button onClick={login} disabled={isLoggingIn} className="w-full h-11" size="lg">
            {isLoggingIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoggingIn ? 'Signing in...' : 'Sign in with Internet Identity'}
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
