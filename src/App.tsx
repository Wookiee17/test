import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useState, useEffect } from "react";
import { useVersionCheck } from "./hooks/useVersionCheck";
import { ClarityProvider } from "./components/providers/ClarityProvider";
import { ClickHouseAnalyticsProvider } from "./components/providers/ClickHouseAnalyticsProvider";
import { PageViewTracker } from "./components/analytics/PageViewTracker";
import { TagsProvider } from "./contexts/TagsContext";
import { SoundbitesProvider } from "./contexts/SoundbitesContext";
import NotFound from "./pages/NotFound";
import { Login } from "./pages/auth/Login";
import { Verify } from "./pages/auth/Verify";
import { OnboardingForm } from "./pages/auth/OnboardingForm";
import { WelcomePage } from "./pages/auth/WelcomePage";
import { SamlCallback } from "./pages/auth/SamlCallback";
import { GoogleSamlCallback } from "./pages/auth/GoogleSamlCallback";
import VersionInfo from "./components/common/VersionInfo";
import GoogleSamlHandler from "./pages/auth/GoogleSamlHandler";
import { SamlLoading } from "./pages/auth/SamlLoading";
import { OAuthLoading } from "./pages/auth/OAuthLoading";
import ExtensionBridge from "./pages/auth/ExtensionBridge";
import MacAppBridge from "./pages/auth/MacAppBridge";
import { MeetingDetail } from "./components/meetings/MeetingDetail";
import Unsubscribe from "./pages/Unsubscribe";
import Dashboard from "./pages/Dashboard";
import "@/styles/globals.css";

const queryClient = new QueryClient();

const AuthWrapper = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Prevent immediate redirect to allow localStorage to be populated
    const initialDelay = setTimeout(() => {
      const checkAuth = () => {
        const token = localStorage.getItem('authToken');
        console.log('Auth check - token present:', !!token);

        if (token) {
          setIsAuthenticated(true);
        } else {
          console.log('No auth token found, redirecting to login');
          // Check if we're already on the login page to prevent loops
          if (window.location.pathname !== '/auth/login') {
            navigate('/auth/login', { replace: true });
          }
        }
      };

      checkAuth();
      window.addEventListener('storage', checkAuth);
      return () => {
        window.removeEventListener('storage', checkAuth);
      };
    }, 300); // Short delay to allow other initialization to complete

    return () => clearTimeout(initialDelay);
  }, [navigate]);

  // Show a loading state while checking authentication
  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen w-full bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          <div className="text-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return children;
};

const DashboardsTabRoute = () => {
  const { tabId } = useParams<{ tabId: string }>();
  return <Dashboard initialMenu="dashboards" initialDashboardTab={tabId} />;
};

const App = () => {
  // Check for version updates and clear cache if needed
  useVersionCheck();

  return (
    <QueryClientProvider client={queryClient}>
      <ClarityProvider>
        <ClickHouseAnalyticsProvider>
        <ThemeProvider defaultTheme="dark" attribute="class">
          <TooltipProvider>
            <TagsProvider>
              <SoundbitesProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter>
                  <PageViewTracker />
                  <Routes>
                    <Route path="/" element={<Navigate to="/vivi" replace />} />
                    <Route path="/auth/login" element={<Login />} />
                    <Route path="/auth/verify" element={<Verify />} />
                    <Route path="/auth/onboarding" element={<OnboardingForm />} />
                    <Route path="/auth/welcome" element={<WelcomePage />} />
                    <Route path="/auth/callback" element={<SamlCallback />} />
                    <Route path="/auth/google-callback" element={<GoogleSamlCallback />} />
                    <Route path="/auth/saml-loading" element={<SamlLoading />} />
                    <Route path="/auth/oauth-loading" element={<OAuthLoading />} />
                    <Route path="/auth/extension-bridge" element={<ExtensionBridge />} />
                    <Route path="/auth/mac-bridge" element={<MacAppBridge />} />
                    <Route path="/unsubscribe" element={<Unsubscribe />} />

                    {/* Support route - opens support dialog */}
                    <Route path="/support" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="vivi" />
                      </AuthWrapper>
                    } />

                    {/* Original dashboard routes */}
                    <Route path="/dashboard" element={
                      <AuthWrapper>
                        <Dashboard />
                      </AuthWrapper>
                    } />
                    <Route path="/dashboards" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="dashboards" />
                      </AuthWrapper>
                    } />
                    <Route path="/dashboards/:tabId" element={
                      <AuthWrapper>
                        <DashboardsTabRoute />
                      </AuthWrapper>
                    } />
                    <Route path="/dashboard/a/:companyId" element={
                      <AuthWrapper>
                        <Dashboard />
                      </AuthWrapper>
                    } />
                    <Route path="/dashboard/contact/:contactId" element={
                      <AuthWrapper>
                        <Dashboard />
                      </AuthWrapper>
                    } />

                    {/* New simplified routes */}
                    <Route path="/vivi" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="vivi" />
                      </AuthWrapper>
                    } />
                    <Route path="/vivi/:sessionId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="vivi" />
                      </AuthWrapper>
                    } />
                    <Route path="/c" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="contacts" />
                      </AuthWrapper>
                    } />
                    <Route path="/c/:contactId/:tabPath" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="contacts" />
                      </AuthWrapper>
                    } />
                    <Route path="/c/:contactId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="contacts" />
                      </AuthWrapper>
                    } />
                    <Route path="/a" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="companies" />
                      </AuthWrapper>
                    } />
                    <Route path="/a/:companyId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="companies" />
                      </AuthWrapper>
                    } />
                    <Route path="/a/:companyId/:tabPath" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="companies" />
                      </AuthWrapper>
                    } />
                    <Route path="/d" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="deals" />
                      </AuthWrapper>
                    } />
                    <Route path="/d/:dealId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="deals" />
                      </AuthWrapper>
                    } />
                    <Route path="/m" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="meetings" />
                      </AuthWrapper>
                    } />
                    <Route path="/m/:meetingId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="meetings" />
                      </AuthWrapper>
                    } />
                    <Route path="/m/:meetingId/*" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="meetings" />
                      </AuthWrapper>
                    } />
                    <Route path="/s" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="success" />
                      </AuthWrapper>
                    } />
                    <Route path="/reports" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="reports" />
                      </AuthWrapper>
                    } />
                    <Route path="/s/:successId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="success" />
                      </AuthWrapper>
                    } />
                    <Route path="/sb" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="soundbites" />
                      </AuthWrapper>
                    } />
                    <Route path="/content-manager" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="content-manager" />
                      </AuthWrapper>
                    } />
                    <Route path="/my-files" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="my-files" />
                      </AuthWrapper>
                    } />
                    <Route path="/sb/:soundBiteId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="soundbites" />
                      </AuthWrapper>
                    } />
                    <Route path="/integrations" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="integrations" />
                      </AuthWrapper>
                    } />

                    <Route path="/myintegrations" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="my-integrations" />
                      </AuthWrapper>
                    } />

                    <Route path="/dms" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="dms" />
                      </AuthWrapper>
                    } />
                    <Route path="/dms/:dmId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="dms" />
                      </AuthWrapper>
                    } />

                    <Route path="/playbooks" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="playbooks" />
                      </AuthWrapper>
                    } />
                    <Route path="/playbooks/:playbookId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="playbooks" />
                      </AuthWrapper>
                    } />

                    <Route path="/email-templates" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="email-templates" />
                      </AuthWrapper>
                    } />
                    <Route path="/email-templates/:emailTemplateId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="email-templates" />
                      </AuthWrapper>
                    } />

                    <Route path="/prompts" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="prompts" />
                      </AuthWrapper>
                    } />
                    <Route path="/prompts/:promptId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="prompts" />
                      </AuthWrapper>
                    } />

                    {/* Added User Management Routes */}
                    <Route path="/users" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="users" />
                      </AuthWrapper>
                    } />
                    <Route path="/roles" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="roles" />
                      </AuthWrapper>
                    } />
                    <Route path="/handover" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="handover" />
                      </AuthWrapper>
                    } />
                    <Route path="/teams" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="teams" />
                      </AuthWrapper>
                    } />

                    <Route path="/release-notes" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="release-notes" />
                      </AuthWrapper>
                    } />

                    <Route path="/icp" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="icps" />
                      </AuthWrapper>
                    } />
                    <Route path="/icp/:segmentId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="icps" />
                      </AuthWrapper>
                    } />

                    <Route path="/customers" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="customers" />
                      </AuthWrapper>
                    } />

                    <Route path="/knowledgebase" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="knowledge-base" />
                      </AuthWrapper>
                    } />
                    <Route path="/groups" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="knowledge-base-groups" />
                      </AuthWrapper>
                    } />

                    <Route path="/battlecards" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="battle-cards" />
                      </AuthWrapper>
                    } />
                    <Route path="/battlecards/:battleCardId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="battle-cards" />
                      </AuthWrapper>
                    } />

                    <Route path="/battlecardtemplates" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="battle-card-template" />
                      </AuthWrapper>
                    } />
                    <Route path="/battlecardtemplates/:templateId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="battle-card-template" />
                      </AuthWrapper>
                    } />

                    <Route path="/managebattlecards" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="manage-battle-cards" />
                      </AuthWrapper>
                    } />
                    <Route path="/managebattlecards/:battleCardId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="manage-battle-cards" />
                      </AuthWrapper>
                    } />

                    {/* Files routes */}
                    <Route path="/my-files" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="my-files" />
                      </AuthWrapper>
                    } />
                    <Route path="/content-manager" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="content-manager" />
                      </AuthWrapper>
                    } />

                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </BrowserRouter>
              </SoundbitesProvider>
            </TagsProvider>
          </TooltipProvider>
          <VersionInfo />
        </ThemeProvider>
        </ClickHouseAnalyticsProvider>
      </ClarityProvider>
    </QueryClientProvider>
  );
};

export default App;
