import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { useState, useEffect } from "react";
import NotFound from "./pages/NotFound";
import { Login } from "./pages/auth/Login";
import { Verify } from "./pages/auth/Verify";
import { MeetingDetail } from "./components/meetings/MeetingDetail";
import Dashboard from "./pages/Dashboard";
import "@/styles/globals.css";

const queryClient = new QueryClient();

const AuthWrapper = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/auth/login', { replace: true });
      }
    };

    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, [navigate]);

  return children;
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" attribute="class">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/verify" element={<Verify />} />
              <Route path="/dashboard" element={
                <AuthWrapper>
                  <Dashboard />
                </AuthWrapper>
              } />
              <Route path="/dashboard/company/:companyId" element={
                <AuthWrapper>
                  <Dashboard />
                </AuthWrapper>
              } />
              <Route path="/dashboard/contact/:contactId" element={
                <AuthWrapper>
                  <Dashboard />
                </AuthWrapper>
              } />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
