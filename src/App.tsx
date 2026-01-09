import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useState, useEffect } from "react";
import "@/styles/globals.css";
import { initAnalytics } from "./utils/analytics";
import { useVersionCheck } from "./hooks/useVersionCheck";
import { ClarityProvider } from "./components/providers/ClarityProvider";
import { PageViewTracker } from "./components/analytics/PageViewTracker";
import { TagsProvider } from "./contexts/TagsContext";
import { SoundbitesProvider } from "./contexts/SoundbitesContext";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Unsubscribe from "./pages/Unsubscribe";
import { Login } from "./pages/auth/Login";
import { Verify } from "./pages/auth/Verify";
import { OnboardingForm } from "./pages/auth/OnboardingForm";
import { WelcomePage } from "./pages/auth/WelcomePage";
import { SamlCallback } from "./pages/auth/SamlCallback";
import VersionInfo from "./components/common/VersionInfo";
import GoogleSamlHandler from "./pages/auth/GoogleSamlHandler";
import { SamlLoading } from "./pages/auth/SamlLoading";
import { OAuthLoading } from "./pages/auth/OAuthLoading";
import ExtensionBridge from "./pages/auth/ExtensionBridge";

const LowercasePathRedirect = () => {
  const location = useLocation();
  const { pathname, search, hash } = location;

  const normalizePath = () => {
    // Normalize to short paths
    if (pathname === "/companies") return "/a";
    if (pathname.startsWith("/companies/")) return `/a/${pathname.slice(11)}`;

    if (pathname === "/contacts") return "/c";
    if (pathname.startsWith("/contacts/")) return `/c/${pathname.slice(10)}`;

    if (pathname === "/deals") return "/d";
    if (pathname.startsWith("/deals/")) return `/d/${pathname.slice(7)}`;

    if (pathname === "/meetings") return "/m";
    if (pathname.startsWith("/meetings/")) return `/m/${pathname.slice(10)}`;

    if (pathname === "/success") return "/s";
    if (pathname.startsWith("/success/")) return `/s/${pathname.slice(9)}`;

    if (pathname === "/soundbites") return "/sb";
    if (pathname.startsWith("/soundbites/")) return `/sb/${pathname.slice(12)}`;

    if (pathname === "/email-templates") return "/emailtemplates";

    return pathname.toLowerCase();
  };

  const normalizedPath = normalizePath();
  const normalized = `${normalizedPath}${search}${hash}`;
  const current = `${pathname}${search}${hash}`;

  if (normalized === current) return null;
  return <Navigate to={normalized} replace />;
};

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

const App = () => {
  // Check for version updates and clear cache if needed
  useVersionCheck();

  // Initialize analytics services
  useEffect(() => {
    initAnalytics();
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <ClarityProvider>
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
                    <Route path="/auth/google-callback" element={<GoogleSamlHandler />} />
                    <Route path="/auth/saml-loading" element={<SamlLoading />} />
                    <Route path="/auth/oauth-loading" element={<OAuthLoading />} />
                    <Route path="/auth/extension-bridge" element={<ExtensionBridge />} />
                    <Route path="/unsubscribe" element={<Unsubscribe />} />

                    {/* Original dashboard routes */}
                    <Route path="/dashboard" element={
                      <AuthWrapper>
                        <Dashboard />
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

                    {/* Canonical (human-readable) module routes */}
                    <Route path="/dashboard" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="dashboard" />
                      </AuthWrapper>
                    } />
                    <Route path="/contacts" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="contacts" />
                      </AuthWrapper>
                    } />
                    <Route path="/contacts/:contactId" element={
                      <LowercasePathRedirect />
                    } />
                    <Route path="/companies" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="companies" />
                      </AuthWrapper>
                    } />
                    <Route path="/companies/:companyId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="companies" />
                      </AuthWrapper>
                    } />
                    <Route path="/companies/:companyId/:tabPath" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="companies" />
                      </AuthWrapper>
                    } />
                    <Route path="/deals" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="deals" />
                      </AuthWrapper>
                    } />
                    <Route path="/deals/:dealId" element={
                      <LowercasePathRedirect />
                    } />
                    <Route path="/meetings" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="meetings" />
                      </AuthWrapper>
                    } />
                    <Route path="/meetings/:meetingId" element={
                      <LowercasePathRedirect />
                    } />
                    <Route path="/customers" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="customers" />
                      </AuthWrapper>
                    } />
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
                    <Route path="/groups" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="knowledge-base-groups" />
                      </AuthWrapper>
                    } />
                    <Route path="/knowledgebase" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="knowledge-base" />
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
                    <Route path="/managebattlecards" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="manage-battle-cards" />
                      </AuthWrapper>
                    } />
                    <Route path="/battlecardtemplates" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="battle-card-template" />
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
                    <Route path="/emailtemplates" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="email-templates" />
                      </AuthWrapper>
                    } />
                    <Route path="/emailtemplates/:emailTemplateId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="email-templates" />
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
                    <Route path="/soundbites" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="soundbites" />
                      </AuthWrapper>
                    } />
                    <Route path="/soundbites/:soundBiteId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="soundbites" />
                      </AuthWrapper>
                    } />
                    <Route path="/success" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="success" />
                      </AuthWrapper>
                    } />
                    <Route path="/success/:successId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="success" />
                      </AuthWrapper>
                    } />
                    <Route path="/reports" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="reports" />
                      </AuthWrapper>
                    } />

                    <Route path="/Dashboard/*" element={<LowercasePathRedirect />} />
                    <Route path="/Contacts/*" element={<LowercasePathRedirect />} />
                    <Route path="/Companies/*" element={<LowercasePathRedirect />} />
                    <Route path="/Deals/*" element={<LowercasePathRedirect />} />
                    <Route path="/Meetings/*" element={<LowercasePathRedirect />} />
                    <Route path="/Customers/*" element={<LowercasePathRedirect />} />
                    <Route path="/Users/*" element={<LowercasePathRedirect />} />
                    <Route path="/Roles/*" element={<LowercasePathRedirect />} />
                    <Route path="/Groups/*" element={<LowercasePathRedirect />} />
                    <Route path="/KnowledgeBase/*" element={<LowercasePathRedirect />} />
                    <Route path="/BattleCards/*" element={<LowercasePathRedirect />} />
                    <Route path="/ManageBattleCards/*" element={<LowercasePathRedirect />} />
                    <Route path="/BattleCardTemplates/*" element={<LowercasePathRedirect />} />
                    <Route path="/Dms/*" element={<LowercasePathRedirect />} />
                    <Route path="/EmailTemplates/*" element={<LowercasePathRedirect />} />
                    <Route path="/Playbooks/*" element={<LowercasePathRedirect />} />
                    <Route path="/Integrations/*" element={<LowercasePathRedirect />} />
                    <Route path="/MyIntegrations/*" element={<LowercasePathRedirect />} />
                    <Route path="/SoundBites/*" element={<LowercasePathRedirect />} />
                    <Route path="/Success/*" element={<LowercasePathRedirect />} />
                    <Route path="/Reports/*" element={<LowercasePathRedirect />} />

                    <Route path="/c" element={
                      <Navigate to="/contacts" replace />
                    } />
                    <Route path="/c/:contactId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="contacts" />
                      </AuthWrapper>
                    } />
                    <Route path="/a" element={
                      <Navigate to="/companies" replace />
                    } />
                    <Route path="/a/:companyId" element={
                      <LowercasePathRedirect />
                    } />
                    <Route path="/a/:companyId/:tabPath" element={
                      <LowercasePathRedirect />
                    } />
                    <Route path="/d" element={
                      <Navigate to="/deals" replace />
                    } />
                    <Route path="/d/:dealId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="deals" />
                      </AuthWrapper>
                    } />
                    <Route path="/m" element={
                      <Navigate to="/meetings" replace />
                    } />
                    <Route path="/m/:meetingId" element={
                      <AuthWrapper>
                        <Dashboard initialMenu="meetings" />
                      </AuthWrapper>
                    } />
                    <Route path="/s" element={
                      <Navigate to="/success" replace />
                    } />
                    <Route path="/s/:successId" element={
                      <LowercasePathRedirect />
                    } />
                    <Route path="/sb" element={
                      <Navigate to="/soundbites" replace />
                    } />
                    <Route path="/sb/:soundBiteId" element={
                      <LowercasePathRedirect />
                    } />

                    <Route path="/email-templates" element={
                      <Navigate to="/emailtemplates" replace />
                    } />

                    <Route path="/EmailTemplates/*" element={<LowercasePathRedirect />} />
                    <Route path="/Dms/*" element={<LowercasePathRedirect />} />
                    <Route path="/MyIntegrations/*" element={<LowercasePathRedirect />} />
                    <Route path="/Integrations/*" element={<LowercasePathRedirect />} />

                    <Route path="/Playbooks/*" element={<LowercasePathRedirect />} />

                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </BrowserRouter>
              </SoundbitesProvider>
            </TagsProvider>
          </TooltipProvider>
          <VersionInfo />
        </ThemeProvider>
      </ClarityProvider>
    </QueryClientProvider>
  );
};

export default App;
