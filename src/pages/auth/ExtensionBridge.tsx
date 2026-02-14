import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Chrome Extension Bridge
 *
 * Usage (from Chrome extension):
 *   Open: https://web.saleslife.ai/auth/extension-bridge?redirect_uri=<chrome-extension://.../saleslife>&response_type=token&state=XYZ
 *
 * Behavior:
 * - If authToken exists in localStorage, immediately redirects to redirect_uri with `#access_token=...` (fragment) and preserves `state`.
 * - If no token, stores the redirect info and navigates to Login. After login (SAML callbacks),
 *   those handlers will route back here to complete the redirect to the extension.
 */
const ExtensionBridge: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  const { redirectUri, state, responseType } = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      redirectUri: params.get('redirect_uri') || params.get('redirectUri') || '',
      state: params.get('state') || '',
      responseType: (params.get('response_type') || 'token').toLowerCase(),
    };
  }, []);

  useEffect(() => {
    if (!redirectUri) {
      setError('Missing required parameter: redirect_uri');
      return;
    }

    const token = localStorage.getItem('authToken');

    // Helper: send back to extension
    const redirectBackToExtension = (tok: string) => {
      try {
        // Prefer fragment with access_token for Chrome extension patterns
        const url = new URL(redirectUri);
        // Preserve state via fragment parameters as well
        const hashParams = new URLSearchParams();
        hashParams.set('access_token', tok);
        if (state) hashParams.set('state', state);
        // Optional standard fields (no-op placeholders if unknown)
        hashParams.set('token_type', 'bearer');
        // Compose final URL with fragment
        url.hash = hashParams.toString();
        // Use replace to avoid leaving this page in history
        window.location.replace(url.toString());
      } catch (e) {
        console.error('Failed composing extension redirect URL', e);
        setError('Failed to construct extension redirect URL');
      }
    };

    if (token) {
      // Token exists â€” immediately return to the extension
      redirectBackToExtension(token);
      return;
    }

    // No token â€” store intent and go to Login
    try {
      localStorage.setItem('ext_redirect_uri', redirectUri);
      if (state) localStorage.setItem('ext_state', state);
      if (responseType) localStorage.setItem('ext_response_type', responseType);
    } catch (e) {
      console.warn('Could not persist extension redirect intent', e);
    }

    // After auth, our SAML callbacks will check ext_redirect_uri and route back here
    const nextUrl = new URL(window.location.origin + '/auth/extension-bridge');
    nextUrl.searchParams.set('redirect_uri', redirectUri);
    if (state) nextUrl.searchParams.set('state', state);
    if (responseType) nextUrl.searchParams.set('response_type', responseType);

    // Navigate to login with next param preserved (optional for UI awareness)
    navigate(`/auth/login?next=${encodeURIComponent(nextUrl.toString())}`, { replace: true });
  }, [navigate, redirectUri, state, responseType]);

  return (
    <div className="flex items-center justify-center h-screen w-full bg-background">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" />
        <div className="text-foreground">
          {error ? (
            <>
              <div className="font-semibold mb-1">Extension Bridge Error</div>
              <div className="text-xs text-muted-foreground">{error}</div>
            </>
          ) : (
            <>
              <div className="font-semibold mb-1">Connecting to Chrome Extension...</div>
              <div className="text-xs text-muted-foreground">Please wait while we complete authentication.</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExtensionBridge;

