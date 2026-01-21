import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { CustomerListPage } from './pages/CustomerListPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { DrawingPage } from './pages/DrawingPage';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<CustomerListPage />} />
                <Route path="/customer/:id" element={<CustomerDetailPage />} />
                <Route path="/job/:id" element={<JobDetailPage />} />
                <Route path="/drawing/:jobId/:measureId?" element={<DrawingPage />} />
            </Routes>
        </Router>
    );
}

export default App;
