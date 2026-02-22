import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { AdminRoute, DoctorRoute, PatientRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import RoleSelection from "./pages/RoleSelection";
import PatientLogin from "./pages/PatientLogin";
import PatientRegister from "./pages/PatientRegister";
import DoctorLogin from "./pages/DoctorLogin";
import DoctorSearch from "./pages/DoctorSearch";
import DoctorProfile from "./pages/DoctorProfile";
import PatientDashboard from "./pages/PatientDashboardNew";
import PatientSettings from "./pages/PatientSettings";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorSettings from "./pages/DoctorSettings";
import DoctorSubscriptionPlans from "./pages/DoctorSubscriptionPlans";
import AdminDashboard from "./pages/AdminDashboard";
import Chat from "./pages/Chat";
import Articles from "./pages/Articles";
import ArticleDetail from "./pages/ArticleDetail";
import ArticlesManagement from "./pages/ArticlesManagement";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
      <LanguageProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/role-select" element={<RoleSelection />} />
              <Route path="/login/patient" element={<PatientLogin />} />
              <Route path="/register/patient" element={<PatientRegister />} />
              <Route path="/login/doctor" element={<DoctorLogin />} />
              <Route path="/doctors" element={<DoctorSearch />} />
              <Route path="/doctors/:id" element={<DoctorProfile />} />
              
              {/* Articles Routes */}
              <Route path="/articles" element={<Articles />} />
              <Route path="/articles/:id" element={<ArticleDetail />} />

              {/* Protected Routes */}
              <Route
                path="/patient/dashboard"
                element={
                  <PatientRoute>
                    <PatientDashboard />
                  </PatientRoute>
                }
              />
              <Route
                path="/patient/settings"
                element={
                  <PatientRoute>
                    <PatientSettings />
                  </PatientRoute>
                }
              />
              <Route
                path="/doctor/dashboard"
                element={
                  <DoctorRoute>
                    <DoctorDashboard />
                  </DoctorRoute>
                }
              />
              <Route
                path="/doctor/settings"
                element={
                  <DoctorRoute>
                    <DoctorSettings />
                  </DoctorRoute>
                }
              />
              <Route
                path="/doctor/subscription-plans"
                element={
                  <DoctorRoute>
                    <DoctorSubscriptionPlans />
                  </DoctorRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/articles"
                element={
                  <AdminRoute>
                    <ArticlesManagement />
                  </AdminRoute>
                }
              />
              <Route path="/chat" element={<Chat />} />
              <Route path="/patient/chat" element={<Chat />} />
              <Route 
                path="/doctor/chat" 
                element={
                  <DoctorRoute>
                    <DoctorDashboard />
                  </DoctorRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </LanguageProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
