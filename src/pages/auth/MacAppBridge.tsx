import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthLayout } from '@/components/auth/AuthLayout';

/**
 * Mac App Bridge
 *
 * Entry point: The Mac app opens /auth/login?source=mac_app
 * After successful authentication, all auth callbacks route here.
 *
 * Behavior:
 * - If authToken exists, fires saleslifeai://auth/callback?token=<token>
 * - If no token, redirects to /auth/login (safety guard)
 * - If the OS cannot handle the saleslifeai:// protocol after 2500ms,
 *   shows a "Couldn't open the Mac app" fallback with a retry button.
 */
export function MacAppBridge() {
  const navigate = useNavigate();
  const [showFallback, setShowFallback] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const fireProtocolRedirect = (authToken: string) => {
    window.location.href = `saleslifeai://auth/callback?token=${authToken}`;
  };

  useEffect(() => {
    const authToken = localStorage.getItem('authToken');

    if (!authToken) {
      navigate('/auth/login', { replace: true });
      return;
    }

    setToken(authToken);
    fireProtocolRedirect(authToken);

    // After 2500ms, if the page is still visible the OS did not handle
    // the saleslifeai:// protocol — show the fallback message (FR-011)
    const fallbackTimer = setTimeout(() => {
      if (!document.hidden) {
        setShowFallback(true);
      }
    }, 2500);

    return () => clearTimeout(fallbackTimer);
  }, [navigate]);

  return (
    <AuthLayout>
      <div className="flex flex-col items-center space-y-4 py-2">
        {showFallback ? (
          <>
            <div className="flex flex-col space-y-2 text-center">
              <h1 className="text-xs font-semibold tracking-tight">
                Couldn't open the Mac app
              </h1>
              <p className="text-xs text-muted-foreground">
                Make sure SalesLife is installed and try again.
              </p>
            </div>
            <Button
              className="auth-button w-full"
              onClick={() => {
                if (token) {
                  setShowFallback(false);
                  fireProtocolRedirect(token);
                  setTimeout(() => {
                    if (!document.hidden) setShowFallback(true);
                  }, 2500);
                }
              }}
            >
              Open Mac App
            </Button>
          </>
        ) : (
          <>
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <div className="flex flex-col space-y-1 text-center">
              <h1 className="text-xs font-semibold tracking-tight">
                Returning to SalesLife Mac app...
              </h1>
              <p className="text-xs text-muted-foreground">
                Please wait while we complete authentication.
              </p>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
}

export default MacAppBridge;
