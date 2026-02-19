import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import BottomNav from './BottomNav';
import { useApp } from '../../context/AppContext';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export default function Layout() {
    const { sidebarOpen, toast } = useApp();

    return (
        <div className="app-shell">
            <Sidebar />
            <Topbar />
            <main className={`main-content ${!sidebarOpen ? 'sidebar-collapsed' : ''}`}>
                <Outlet />
            </main>

            <BottomNav />

            {/* Toast Notification */}
            {toast && (
                <div className="toast-container">
                    <div className={`toast toast-${toast.type}`}>
                        {toast.type === 'success' && <CheckCircle size={18} />}
                        {toast.type === 'error' && <AlertCircle size={18} />}
                        {toast.type === 'info' && <Info size={18} />}
                        {toast.message}
                    </div>
                </div>
            )}
        </div>
    );
}
