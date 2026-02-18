import { RouterProvider, createRouter, createRoute, createRootRoute } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import AuthPage from './pages/Auth/AuthPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import ProjectsListPage from './pages/Projects/ProjectsListPage';
import ProjectDetailPage from './pages/Projects/ProjectDetailPage';
import ConnectWordPressPage from './pages/ConnectWordPress/ConnectWordPressPage';
import OptimizationProgressPage from './pages/OptimizationProgress/OptimizationProgressPage';
import BeforeAfterReportPage from './pages/Reports/BeforeAfterReportPage';
import BackupRestorePage from './pages/Backups/BackupRestorePage';
import AccountSettingsPage from './pages/Account/AccountSettingsPage';
import AppShell from './components/layout/AppShell';
import ProfileSetupDialog from './components/account/ProfileSetupDialog';
import AppErrorBoundary from './components/system/AppErrorBoundary';

// Validate Internet Identity URL configuration at module load time
import { validateInternetIdentityUrl } from './lib/iiUrlRuntime';
validateInternetIdentityUrl();

// Root layout component
function RootLayout() {
  const { identity, clear } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const isAuthenticated = !!identity;

  // Show profile setup if authenticated but no profile exists
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <>
      <AppShell />
      {showProfileSetup && <ProfileSetupDialog />}
    </>
  );
}

// Root route with layout
const rootRoute = createRootRoute({
  component: RootLayout,
});

// Auth route
const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: AuthPage,
});

// Protected app routes
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: DashboardPage,
});

const projectsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects',
  component: ProjectsListPage,
});

const projectDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/$projectId',
  component: ProjectDetailPage,
});

const connectWordPressRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/$projectId/connect',
  component: ConnectWordPressPage,
});

const optimizationProgressRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/$projectId/optimization',
  component: OptimizationProgressPage,
});

const reportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/$projectId/report',
  component: BeforeAfterReportPage,
});

const backupsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/projects/$projectId/backups',
  component: BackupRestorePage,
});

const accountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/account',
  component: AccountSettingsPage,
});

const routeTree = rootRoute.addChildren([
  authRoute,
  dashboardRoute,
  projectsRoute,
  projectDetailRoute,
  connectWordPressRoute,
  optimizationProgressRoute,
  reportRoute,
  backupsRoute,
  accountRoute,
]);

const router = createRouter({ routeTree, defaultPreload: 'intent' });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  const { clear } = useInternetIdentity();

  return (
    <AppErrorBoundary onReLogin={clear}>
      <RouterProvider router={router} />
    </AppErrorBoundary>
  );
}
