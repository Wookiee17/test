import React, { useEffect } from 'react';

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
        
        // 1. Clear storage first
        window.localStorage.clear();
        
        // 2. Store the token using direct property assignment
        window.localStorage.authToken = token;
        
        // 3. Also use the standard method as backup
        window.localStorage.setItem('authToken', token);
        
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
        window.localStorage.setItem('userEmail', userEmail);
        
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
        
        // Show status to user
        document.body.innerHTML = '<div style="padding: 20px; color: green;">Authentication successful! Redirecting...</div>';
        
        // Determine navigation path
        let redirectPath = '/dashboard'; // Default
        
        if (isOnboardingDone === 'True') {
          if (isEnrichmentDone === 'True') {
            redirectPath = '/dashboard';
          } else {
            redirectPath = '/auth/welcome';
          }
        } else {
          redirectPath = '/auth/onboarding';
        }
        
        console.log('Navigation path:', redirectPath);
        
        // Force navigation with a small delay to ensure storage completes
        setTimeout(() => {
          console.log('Force navigating to:', redirectPath);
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
