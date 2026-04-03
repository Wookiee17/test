import React, { useEffect } from 'react';
import { resetFetchOnlineFlag } from '@/api/agendaSession';

/**
 * A minimal component to handle Google SAML authentication callback
 * This component focuses solely on extracting and storing the token correctly
 */
const GoogleSamlHandler: React.FC = () => {
  useEffect(() => {
    // Direct function for parsing URL params and handling auth
    function handleAuth() {
      try {
        // Get URL parameters
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');
        
        // Debug info
        console.log('SAML Auth Parameters:', {
          token: token ? `${token.substring(0, 5)}...` : 'missing',
          params: Object.fromEntries(params.entries())
        });
        
        // Validate token
        if (!token) {
          console.error('No token found in URL');
          document.body.innerHTML = '<div style="padding: 20px; color: red;">Error: No authentication token found</div>';
          return;
        }
        
        // =============================================
        // CRITICAL SECTION: TOKEN STORAGE
        // =============================================
        
        // Preserve Chrome extension redirect intent across storage clear
        const preservedExt = {
          redirectUri: window.localStorage.getItem('ext_redirect_uri'),
          state: window.localStorage.getItem('ext_state'),
          responseType: window.localStorage.getItem('ext_response_type'),
        };

        // 1. Clear storage first (then restore preserved keys)
        window.localStorage.clear();
        if (preservedExt.redirectUri) window.localStorage.setItem('ext_redirect_uri', preservedExt.redirectUri);
        if (preservedExt.state) window.localStorage.setItem('ext_state', preservedExt.state);
        if (preservedExt.responseType) window.localStorage.setItem('ext_response_type', preservedExt.responseType);
        
        // 2. Store the token using direct property assignment
        window.localStorage.authToken = token;
        
        // 3. Also use the standard method as backup
        window.localStorage.setItem('authToken', token);
        resetFetchOnlineFlag();
        
        // 4. Verify storage worked
        const storedToken = window.localStorage.getItem('authToken');
        console.log('Token stored correctly?', !!storedToken);
        
        // If we couldn't store the token, show error
        if (!storedToken) {
          console.error('Failed to store token!', { localStorage: window.localStorage });
          document.body.innerHTML = '<div style="padding: 20px; color: red;">Error: Could not store authentication token</div>';
          return;
        }
        
        // =============================================
        // Store additional data
        // =============================================
        const orgId = params.get('orgId') || '';
        const isOnboardingDone = params.get('isOnboardingDone') || 'false';
        const isEnrichmentDone = params.get('isEnrichmentDone') || 'false';
        const userId = params.get('userId') || '';
        const userEmail = params.get('userEmail') || '';
        const name = params.get('name') || '';
        
        window.localStorage.setItem('orgId', orgId);
        window.localStorage.setItem('isOnboardingDone', isOnboardingDone);
        window.localStorage.setItem('isEnrichmentDone', isEnrichmentDone);
        window.localStorage.setItem('userId', userId);
        window.localStorage.setItem('email', userEmail);
        
        // Store user object for backward compatibility
        window.localStorage.setItem('user', JSON.stringify({
          id: userId,
          email: userEmail,
          name: name,
          orgId: orgId
        }));
        
        // =============================================
        // NAVIGATION
        // =============================================

        // If the Chrome extension initiated this login, hand the token back immediately
        const extRedirectUri = window.localStorage.getItem('ext_redirect_uri');
        const extState = window.localStorage.getItem('ext_state') || '';
        const extResponseType = (window.localStorage.getItem('ext_response_type') || 'token').toLowerCase();

        if (extRedirectUri) {
          // Clear intent keys to avoid reuse
          window.localStorage.removeItem('ext_redirect_uri');
          window.localStorage.removeItem('ext_state');
          window.localStorage.removeItem('ext_response_type');

          const bridge = new URL(window.location.origin + '/auth/extension-bridge');
          bridge.searchParams.set('redirect_uri', extRedirectUri);
          if (extState) bridge.searchParams.set('state', extState);
          if (extResponseType) bridge.searchParams.set('response_type', extResponseType);

          // Immediate redirect to the bridge which returns token to extension
          window.location.replace(bridge.toString());
          return;
        }

        // Otherwise, proceed to app default path
        document.body.innerHTML = '<div style="padding: 20px; color: green;">Authentication successful! Redirecting...</div>';
        const redirectPath = '/vivi';
        console.log('Navigation path:', redirectPath);
        setTimeout(() => {
          window.location.href = redirectPath;
        }, 500);
      } catch (error) {
        console.error('Critical error in SAML handler:', error);
        document.body.innerHTML = `<div style="padding: 20px; color: red;">Critical error: ${error.message}</div>`;
      }
    }
    
    // Execute immediately
    handleAuth();
  }, []);
  
  // Minimal UI
  return <div style={{ padding: '20px', textAlign: 'center' }}>Processing authentication...</div>;
};

export default GoogleSamlHandler;
