import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { AccountPage } from "@/pages/AccountPage";
import { WargaPage } from "@/pages/WargaPage";
import { BalitaPage } from "@/pages/BalitaPage";
import { PraSekolahPage } from "@/pages/PraSekolahPage";
import { DewasaPage } from "@/pages/DewasaPage";
import { RemajaPage } from "@/pages/RemajaPage";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";
import { SiteHeader } from "@/components/navbar/site-header";
import { ErrorBoundary } from "@/components/ErrorBoundary";

function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

function AppLayout() {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />

        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <Outlet />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-muted/30">
        <div className="space-y-3 text-center">
          <Skeleton className="mx-auto h-12 w-12 rounded-xl" />
          <Skeleton className="mx-auto h-4 w-36" />
          <Skeleton className="mx-auto h-3 w-28" />
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <LoginPage />}
      />
      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="warga" element={<WargaPage />} />
          <Route path="balita" element={<BalitaPage />} />
          <Route path="prasekolah" element={<PraSekolahPage />} />
          <Route path="remaja" element={<RemajaPage />} />
          <Route path="dewasa" element={<DewasaPage />} />
          <Route path="laporan" element={<ReportsPage />} />
          <Route path="account" element={<AccountPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
