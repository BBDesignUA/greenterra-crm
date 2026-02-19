import { createContext, useContext, useState } from 'react';
import { RECEPTIONISTS } from '../data/receptionists';
import { BASE_RATES, FEES, DISCOUNTS } from '../data/pricing';
import { QUOTES as INITIAL_QUOTES } from '../data/quotes';
import { CLIENTS as INITIAL_CLIENTS } from '../data/clients';
import { DUMPSTERS as INITIAL_DUMPSTERS } from '../data/dumpsters';
import { RECEPTIONISTS as INITIAL_RECEPTIONISTS } from '../data/receptionists';

const INITIAL_NOTIFICATIONS = [
    { id: 1, title: 'New Quote', message: 'Sarah Brennan requested a 15-Yard dumpster.', time: '5m ago', type: 'info', read: false },
    { id: 2, title: 'Maintenance Alert', message: 'GT-003 is overdue for axle service.', time: '2h ago', type: 'warning', read: false },
    { id: 3, title: 'Quote Confirmed', message: 'Angela Wright confirmed Q-2025-0015.', time: '4h ago', type: 'success', read: true },
    { id: 4, title: 'System Update', message: 'CRM version 1.0.1 is now live.', time: '1d ago', type: 'info', read: true },
];

const AppContext = createContext(null);

export function AppProvider({ children }) {
    const [role, setRole] = useState('admin'); // 'admin' | 'receptionist'
    const [currentUser, setCurrentUser] = useState(RECEPTIONISTS[0]);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    // Live data stores (mock â€” resets on reload)
    const [quotes, setQuotes] = useState(INITIAL_QUOTES);
    const [clients, setClients] = useState(INITIAL_CLIENTS);
    const [dumpsters, setDumpsters] = useState(INITIAL_DUMPSTERS);
    const [receptionists, setReceptionists] = useState(INITIAL_RECEPTIONISTS);
    const [pricingConfig, setPricingConfig] = useState({
        baseRates: { ...BASE_RATES },
        fees: { ...FEES },
        discounts: { ...DISCOUNTS },
    });
    const [companyInfo, setCompanyInfo] = useState({
        name: 'Green Terra Disposal Inc.',
        phone: '(215) 703-7302',
        email: 'info@greenterradisposal.com',
        location: 'Doylestown, PA 18901',
        license: 'Certified Waste Hauler',
        counties: 'Bucks, Montgomery, Chester, Lehigh',
    });
    const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

    const [toast, setToast] = useState(null);

    function showToast(message, type = 'success') {
        setToast({ message, type, id: Date.now() });
        setTimeout(() => setToast(null), 3500);
    }

    function toggleRole() {
        setRole(r => (r === 'admin' ? 'receptionist' : 'admin'));
    }

    function addQuote(quote) {
        setQuotes(prev => [quote, ...prev]);
    }

    function updateQuoteStatus(id, status) {
        setQuotes(prev => prev.map(q => q.id === id ? { ...q, status } : q));
    }

    function addClient(client) {
        setClients(prev => [client, ...prev]);
    }

    function updateDumpsterStatus(id, status, note = '') {
        setDumpsters(prev => prev.map(d => d.id === id ? { ...d, status, maintenanceNote: note } : d));
    }

    function addDumpster(dumpster) {
        setDumpsters(prev => [dumpster, ...prev]);
    }

    function updateDumpster(id, data) {
        setDumpsters(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));
    }

    function addReceptionist(rec) {
        setReceptionists(prev => [...prev, rec]);
    }

    function updateReceptionist(id, data) {
        setReceptionists(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
    }

    function savePricingConfig(config) {
        setPricingConfig(config);
        showToast('Pricing configuration saved!');
    }

    function updateCompanyInfo(info) {
        setCompanyInfo(info);
        showToast('Company information updated!');
    }

    function markNotificationRead(id) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    }

    function clearNotifications() {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }

    const stats = {
        openQuotes: quotes.filter(q => ['pending', 'confirmed'].includes(q.status)).length,
        totalQuotes: quotes.length,
        totalClients: clients.length,
        activeRentals: quotes.filter(q => q.status === 'active').length,
        dumpstersAvailable: dumpsters.filter(d => d.status === 'available').length,
    };

    return (
        <AppContext.Provider value={{
            role, toggleRole,
            currentUser, setCurrentUser,
            sidebarOpen, setSidebarOpen,
            mobileSidebarOpen, setMobileSidebarOpen,
            quotes, addQuote, updateQuoteStatus,
            clients, addClient,
            dumpsters, addDumpster, updateDumpster, updateDumpsterStatus,
            receptionists, addReceptionist, updateReceptionist,
            pricingConfig, savePricingConfig,
            companyInfo, updateCompanyInfo,
            notifications, markNotificationRead, clearNotifications,
            stats,
            toast, showToast,
        }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useApp must be used inside AppProvider');
    return ctx;
}
