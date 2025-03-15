import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import NotFound from "./pages/NotFound";
import { Login } from "./pages/auth/Login";
import { Verify } from "./pages/auth/Verify";
import { MeetingDetail } from "./components/meetings/MeetingDetail";
import Dashboard from "./pages/Dashboard";
import "@/styles/globals.css";

const queryClient = new QueryClient();

const App = () => {
  const token = localStorage.getItem('authToken');

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" attribute="class">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={token ? <Navigate to="/dashboard" replace /> : <Navigate to="/auth/login" replace />} />
              <Route path="/auth/login" element={token ? <Navigate to="/dashboard" replace /> : <Login />} />
              <Route path="/auth/verify" element={token ? <Navigate to="/dashboard" replace /> : <Verify />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
