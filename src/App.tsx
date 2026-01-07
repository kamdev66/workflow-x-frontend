import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Pages
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import ApprovalFlows from "./pages/admin/ApprovalFlows";
import AuditLogs from "./pages/admin/AuditLogs";

// Manager Pages
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import TeamRequests from "./pages/manager/TeamRequests";
import MyTeam from "./pages/manager/MyTeam";

// Employee Pages
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import MyRequests from "./pages/employee/MyRequests";
import NewRequest from "./pages/employee/NewRequest";
import RequestDetails from "./pages/employee/RequestDetails";

const queryClient = new QueryClient();

/** Redirect user based on role AFTER auth loads */
function RoleBasedRedirect() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case "ADMIN":
      return <Navigate to="/admin" replace />;
    case "MANAGER":
      return <Navigate to="/manager" replace />;
    case "EMPLOYEE":
      return <Navigate to="/employee" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />

          <Routes>
            {/* Public */}
            <Route path="/" element={<RoleBasedRedirect />} />
            <Route path="/login" element={<Login />} />

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/approval-flows" element={<ApprovalFlows />} />
              <Route path="/admin/audit-logs" element={<AuditLogs />} />
            </Route>

            {/* Manager Routes */}
            <Route element={<ProtectedRoute allowedRoles={["MANAGER"]} />}>
              <Route path="/manager" element={<ManagerDashboard />} />
              <Route path="/manager/requests" element={<TeamRequests />} />
              <Route path="/manager/team" element={<MyTeam />} />
            </Route>

            {/* Employee Routes */}
            <Route element={<ProtectedRoute allowedRoles={["EMPLOYEE"]} />}>
              <Route path="/employee" element={<EmployeeDashboard />} />
              <Route path="/employee/requests" element={<MyRequests />} />
              <Route path="/employee/requests/new" element={<NewRequest />} />
              <Route
                path="/employee/requests/:requestId"
                element={<RequestDetails />}
              />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
