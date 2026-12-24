import { Component, lazy, type ReactNode, Suspense } from 'react';
import { Navigate, createBrowserRouter, RouterProvider, useNavigate } from 'react-router';
import { Toaster } from 'sonner';

import { CasePage, CaseRequestPage, CasesPage } from '@/pages/cases';
import { DashboardPage } from '@/pages/dashboard';
import { ProfilePage } from '@/pages/profile';
import { SettingsPage } from '@/pages/settings';
import { VaccinePage, VaccineSchedulePage } from '@/pages/vaccine';
import { Btn, Busy, Empty } from '@/vetkit';

import { isDark, usePrefs } from './prefs';
import { Shell } from './Shell';

// The feed solver is the largest part, so it loads only when it is opened.
const FeedPage = lazy(() => import('@/pages/feed').then((m) => ({ default: m.FeedPage })));

class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <Empty icon="AlertTriangle" title="This page could not be shown" t="Your saved work is safe on this device.">
        <Btn t="Load again" kind="dk" icon="RefreshCw" onPress={() => location.reload()} />
      </Empty>
    ) : (
      this.props.children
    );
  }
}
function NotFound() {
  const go = useNavigate();
  return (
    <Empty icon="FolderOpen" title="Page not found" t="The link may be old.">
      <Btn t="Go to dashboard" kind="dk" onPress={() => go('/')} />
    </Empty>
  );
}
const router = createBrowserRouter([
  {
    element: <Shell />,
    errorElement: (
      <Empty icon="AlertTriangle" title="Something went wrong" t="Load the page again.">
        <Btn t="Load again" kind="dk" onPress={() => location.reload()} />
      </Empty>
    ),
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/cases', element: <CasesPage /> },
      { path: '/cases/request/:req', element: <CaseRequestPage /> },
      { path: '/cases/:id/:sec?', element: <CasePage /> },
      { path: '/vaccination', element: <VaccinePage /> },
      { path: '/vaccination/:id', element: <VaccineSchedulePage /> },
      {
        path: '/feed',
        element: (
          <Suspense fallback={<Busy t="Opening the feed lab" />}>
            <FeedPage />
          </Suspense>
        ),
      },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/settings/profile', element: <Navigate to="/profile" replace /> },
      { path: '/settings/:part?', element: <SettingsPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export function App() {
  const dark = isDark(usePrefs());
  return (
    <Guard>
      <RouterProvider router={router} />
      <Toaster position="bottom-right" richColors closeButton theme={dark ? 'dark' : 'light'} />
    </Guard>
  );
}
