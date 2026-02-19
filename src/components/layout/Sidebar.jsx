import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, FileText, Users, Trash2, DollarSign,
    Tag, UserCheck, Settings, ChevronLeft, ChevronRight,
    LogOut, ShieldCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', section: 'MAIN' },
    { to: '/quotes', icon: FileText, label: 'Quotes', section: null },
    { to: '/clients', icon: Users, label: 'Clients', section: null },
    { to: '/dumpsters', icon: Trash2, label: 'Dumpsters', section: null },
    { to: '/pricing', icon: DollarSign, label: 'Pricing Config', section: 'ADMIN', adminOnly: true },
    { to: '/discounts', icon: Tag, label: 'Discounts', section: null, adminOnly: true },
    { to: '/receptionists', icon: UserCheck, label: 'Receptionists', section: null, adminOnly: true },
    { to: '/settings', icon: Settings, label: 'Settings', section: 'SYSTEM' },
];

export default function Sidebar() {
    const { role, sidebarOpen, setSidebarOpen, mobileSidebarOpen, setMobileSidebarOpen, currentUser } = useApp();
    const navigate = useNavigate();
    const location = useLocation();

    const collapsed = !sidebarOpen;

    const visibleItems = NAV_ITEMS.filter(i => !i.adminOnly || role === 'admin');

    let lastSection = null;

    function handleLogout() {
        navigate('/login');
    }

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={`sidebar-overlay ${mobileSidebarOpen ? 'show' : ''}`}
                onClick={() => setMobileSidebarOpen(false)}
            />

            <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
                {/* Logo */}
                <div className="sidebar-logo">
                    {collapsed ? (
                        <div style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
                            {/* Small globe icon for collapsed state */}
                            <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                        </div>
                    ) : (
                        <img src="/assets/logo.png" alt="Green Terra Disposal" />
                    )}
                </div>

                {/* Nav */}
                <nav className="sidebar-nav">
                    {visibleItems.map((item) => {
                        const showSection = item.section && item.section !== lastSection;
                        if (showSection) lastSection = item.section;
                        const Icon = item.icon;
                        const isActive = location.pathname.startsWith(item.to);

                        return (
                            <div key={item.to}>
                                {showSection && !collapsed && (
                                    <div className="sidebar-section-label">{item.section}</div>
                                )}
                                <NavLink
                                    to={item.to}
                                    className={`nav-item ${isActive ? 'active' : ''}`}
                                    onClick={() => setMobileSidebarOpen(false)}
                                    title={collapsed ? item.label : undefined}
                                >
                                    <Icon size={18} />
                                    <span className="nav-label">{item.label}</span>
                                    {item.adminOnly && !collapsed && (
                                        <span style={{ marginLeft: 'auto', fontSize: 9, background: 'rgba(245,158,11,.2)', color: '#F59E0B', padding: '2px 5px', borderRadius: 4, fontWeight: 700 }}>
                                            ADMIN
                                        </span>
                                    )}
                                </NavLink>
                            </div>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="sidebar-footer">
                    <button
                        className="nav-item"
                        onClick={handleLogout}
                        title={collapsed ? 'Logout' : undefined}
                        style={{ width: '100%', border: 'none', background: 'none' }}
                    >
                        <LogOut size={18} />
                        {!collapsed && <span className="nav-label">Logout</span>}
                    </button>

                    {/* Collapse toggle (desktop) */}
                    <button
                        className="nav-item"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        style={{ width: '100%', border: 'none', background: 'none', marginTop: 4 }}
                    >
                        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                        {!collapsed && <span className="nav-label">Collapse</span>}
                    </button>
                </div>
            </aside>
        </>
    );
}
