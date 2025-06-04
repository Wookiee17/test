import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function SamlCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');
    const error = urlParams.get('error');
    const userData = urlParams.get('user');

    if (token && userData) {
      try {
        const user = JSON.parse(decodeURIComponent(userData));
        // Store user data and redirect to main app
        localStorage.setItem('authToken', token); // Using 'authToken' to be consistent with existing Login.tsx
        localStorage.setItem('user', JSON.stringify(user));
        // Potentially add analytics tracking here for SAML login success
        // e.g., posthog.capture('saml_login_success', { user_email: user.email });
        navigate('/dashboard');
      } catch (e) {
        console.error('Error parsing user data from SAML callback:', e);
        // Potentially add analytics tracking here for SAML login error
        // e.g., posthog.capture('saml_login_error', { error_message: 'Error parsing user data' });
        // Optionally, redirect to an error page or show an error message
        navigate('/auth/login?error=saml_data_parse_error'); 
      }
    } else if (error) {
      console.error('SAML Auth error:', error);
      // Potentially add analytics tracking here for SAML login error
      // e.g., posthog.capture('saml_login_error', { error_message: error });
      // Optionally, redirect to an error page or show an error message
      navigate(`/auth/login?error=${encodeURIComponent(error)}`);
    } else {
      // Handle cases where token or user data is missing without an explicit error
      console.warn('SAML callback received without token/user data or error.');
      // Potentially add analytics tracking here for SAML login error
      // e.g., posthog.capture('saml_login_error', { error_message: 'Missing token or user data' });
      navigate('/auth/login?error=saml_missing_data');
    }
  }, [navigate]);

  // Render a loading indicator or a simple message while processing
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <p>Processing SAML authentication...</p>
      {/* You could add a spinner component here */}
    </div>
  );
}

export default SamlCallback;
