import { lazy, Suspense, useEffect } from 'react';
import { createBrowserRouter, createRoutesFromElements, Navigate, Outlet, Route, RouterProvider } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ThemeToggle } from './components/ThemeToggle';
import { ToastProvider } from './components/ui/Toast';
import { ThemeProvider } from './context/ThemeContext';
import { LoginPage } from './pages/LoginPage';
import { AuthStore } from './services/auth';

// Each page is a file of its own, loaded when it is first opened.
const CustomerDetailPage = lazy(() => import('./pages/CustomerDetailPage'));
const CustomerListPage = lazy(() => import('./pages/CustomerListPage'));
const DrawingPage = lazy(() => import('./pages/DrawingPage'));
const FinanceManagementPage = lazy(() => import('./pages/FinanceManagementPage'));
const JobDetailPage = lazy(() => import('./pages/JobDetailPage'));
const PriceListPage = lazy(() => import('./pages/PriceListPage'));
const QuotePage = lazy(() => import('./pages/QuotePage'));
const SavedQuotesPage = lazy(() => import('./pages/SavedQuotesPage'));

/** What every page has around it. */
function AppLayout() {
    return (
        <div className="app">
            <ThemeToggle />
            <ErrorBoundary>
                <Suspense fallback={<div className="page-message">Yükleniyor...</div>}>
                    <Outlet />
                </Suspense>
            </ErrorBoundary>
        </div>
    );
}

const router = createBrowserRouter(createRoutesFromElements(
    <Route element={<AppLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
            <Route path="/" element={<CustomerListPage />} />
            <Route path="/customer/:id" element={<CustomerDetailPage />} />
            <Route path="/job/:id" element={<JobDetailPage />} />
            <Route path="/job/:id/quote" element={<QuotePage />} />
            <Route path="/job/:id/saved-quotes" element={<SavedQuotesPage />} />
            <Route path="/drawing/:jobId/:measureId?" element={<DrawingPage />} />
            <Route path="/price-list" element={<PriceListPage />} />
            <Route path="/finance" element={<FinanceManagementPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
));

export default function App() {
    useEffect(() => { void AuthStore.bootstrap(); }, []);

    return (
        <ThemeProvider>
            <ToastProvider>
                <RouterProvider router={router} />
            </ToastProvider>
        </ThemeProvider>
    );
}
