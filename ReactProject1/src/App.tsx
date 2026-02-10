import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CustomerListPage } from './pages/CustomerListPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { DrawingPage } from './pages/DrawingPage';
import { PriceListPage } from './pages/PriceListPage';

import { ThemeProvider } from './context/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';

function App() {
    return (
        <ThemeProvider>
            <Router>
                <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)', color: 'var(--text-main)', transition: 'background-color 0.3s, color 0.3s' }}>
                    <ThemeToggle />
                    <Routes>
                        <Route path="/" element={<CustomerListPage />} />
                        <Route path="/customer/:id" element={<CustomerDetailPage />} />
                        <Route path="/job/:id" element={<JobDetailPage />} />
                        <Route path="/drawing/:jobId/:measureId?" element={<DrawingPage />} />
                        <Route path="/price-list" element={<PriceListPage />} />
                    </Routes>
                </div>
            </Router>
        </ThemeProvider>
    );
}

export default App;
