import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ThemeToggle } from './components/ThemeToggle';
import { ToastProvider } from './components/ui/Toast';
import { ThemeProvider } from './context/ThemeContext';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { CustomerListPage } from './pages/CustomerListPage';
import { DrawingPage } from './pages/DrawingPage';
import { FinanceManagementPage } from './pages/FinanceManagementPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { LoginPage } from './pages/LoginPage';
import { PriceListPage } from './pages/PriceListPage';
import { SavedQuotesPage } from './pages/SavedQuotesPage';
import { AuthStore } from './services/auth';

export default function App() {
    useEffect(() => { void AuthStore.bootstrap(); }, []);

    return (
        <ThemeProvider>
            <ToastProvider>
                <BrowserRouter>
                    <div className="app">
                        <ThemeToggle />
                        <Routes>
                            <Route path="/login" element={<LoginPage />} />
                            <Route element={<ProtectedRoute />}>
                                <Route path="/" element={<CustomerListPage />} />
                                <Route path="/customer/:id" element={<CustomerDetailPage />} />
                                <Route path="/job/:id" element={<JobDetailPage />} />
                                <Route path="/job/:id/saved-quotes" element={<SavedQuotesPage />} />
                                <Route path="/drawing/:jobId/:measureId?" element={<DrawingPage />} />
                                <Route path="/price-list" element={<PriceListPage />} />
                                <Route path="/finance" element={<FinanceManagementPage />} />
                            </Route>
                            <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                    </div>
                </BrowserRouter>
            </ToastProvider>
        </ThemeProvider>
    );
}
