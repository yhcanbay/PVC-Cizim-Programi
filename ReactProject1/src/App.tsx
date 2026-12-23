import { useEffect } from 'react';
import { AuthStore } from './services/auth';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CustomerListPage } from './pages/CustomerListPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { DrawingPage } from './pages/DrawingPage';
import { PriceListPage } from './pages/PriceListPage';
import { SavedQuotesPage } from './pages/SavedQuotesPage';
import { FinanceManagementPage } from './pages/FinanceManagementPage';

import { ThemeProvider } from './context/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import { ToastProvider } from './components/ui/Toast';
import { LoginPage } from './pages/LoginPage';
import { ProtectedRoute } from './components/ProtectedRoute';

function App() {
    useEffect(() => { void AuthStore.bootstrap(); }, []);
    return (
        <ThemeProvider>
            <ToastProvider>
            <Router>
                <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)', color: 'var(--text-main)', transition: 'background-color 0.3s, color 0.3s' }}>
                    <ThemeToggle />
                    <Routes>
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/" element={<ProtectedRoute><CustomerListPage /></ProtectedRoute>} />
                        <Route path="/customer/:id" element={<ProtectedRoute><CustomerDetailPage /></ProtectedRoute>} />
                        <Route path="/job/:id" element={<ProtectedRoute><JobDetailPage /></ProtectedRoute>} />
                        <Route path="/job/:id/saved-quotes" element={<ProtectedRoute><SavedQuotesPage /></ProtectedRoute>} />
                        <Route path="/drawing/:jobId/:measureId?" element={<ProtectedRoute><DrawingPage /></ProtectedRoute>} />
                        <Route path="/price-list" element={<ProtectedRoute><PriceListPage /></ProtectedRoute>} />
                        <Route path="/finance" element={<ProtectedRoute><FinanceManagementPage /></ProtectedRoute>} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </div>
            </Router>
            </ToastProvider>
        </ThemeProvider>
    );
}

export default App;
