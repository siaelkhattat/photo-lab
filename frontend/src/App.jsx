import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Commandes from './pages/Commandes';
import Production from './pages/Production';
import CorrectionIA from './pages/CorrectionIA';
import QualiteIA from './pages/QualiteIA';
import Stocks from './pages/Stocks';
import Tarifs from './pages/Tarifs';
import Clients from './pages/Clients';
import './App.css';

function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { borderRadius: '12px', fontSize: '14px' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <main className="flex-1 overflow-auto p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/commandes" element={<Commandes />} />
            <Route path="/production" element={<Production />} />
            <Route path="/ia/correction" element={<CorrectionIA />} />
            <Route path="/ia/qualite" element={<QualiteIA />} />
            <Route path="/stocks" element={<Stocks />} />
            <Route path="/tarifs" element={<Tarifs />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
