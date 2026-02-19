import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Bell, Plus, ShieldCheck, User, Check, Trash2, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const PAGE_TITLES = {
    '/dashboard': 'Dashboard',
    '/quotes': 'Quotes',
    '/quotes/new': 'New Quote',
    '/clients': 'Clients',
    '/dumpsters': 'Dumpsters',
    '/pricing': 'Pricing Config',
    '/discounts': 'Discounts',
    '/receptionists': 'Receptionists',
    '/settings': 'Settings',
};

const NOTIF_ICONS = {
    info: { Icon: Info, color: 'var(--primary)' },
    warning: { Icon: AlertTriangle, color: 'var(--warning)' },
    success: { Icon: CheckCircle, color: 'var(--success)' },
};

export default function Topbar() {
    const {
        role, toggleRole, currentUser, sidebarOpen, setMobileSidebarOpen,
        notifications, markNotificationRead, clearNotifications
    } = useApp();
    const location = useLocation();
    const navigate = useNavigate();
    const [showNotifs, setShowNotifs] = useState(false);
    const dropdownRef = useRef(null);

    const unreadCount = notifications.filter(n => !n.read).length;

    const pathKey = Object.keys(PAGE_TITLES).find(k =>
        location.pathname === k || location.pathname.startsWith(k + '/')
    );
    const title = PAGE_TITLES[pathKey] || 'CRM';

    // Detect if quote detail page
    const isQuoteDetail = location.pathname.match(/^\/quotes\/Q-/);
    const displayTitle = isQuoteDetail
        ? 'Quote Detail'
        : location.pathname.match(/^\/clients\/C/)
            ? 'Client Detail'
            : title;

    // Close dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowNotifs(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className={`topbar ${!sidebarOpen ? 'sidebar-collapsed' : ''}`}>
            <div className="topbar-left">
                <button
                    className="btn btn-ghost mobile-menu-btn"
                    style={{ padding: 4, marginRight: 8 }}
                    onClick={() => setMobileSidebarOpen(true)}
                >
                    <Menu size={22} />
                </button>
                <div>
                    <div className="topbar-title">{displayTitle}</div>
                </div>
            </div>

            <div className="topbar-right">
                {/* Role Toggle */}
                <div className="role-toggle">
                    <button
                        className={`role-toggle-btn ${role === 'admin' ? 'active' : ''}`}
                        onClick={() => role !== 'admin' && toggleRole()}
                    >
                        Admin
                    </button>
                    <button
                        className={`role-toggle-btn ${role === 'receptionist' ? 'active' : ''}`}
                        onClick={() => role !== 'receptionist' && toggleRole()}
                    >
                        Receptionist
                    </button>
                </div>

                {/* New Quote CTA */}
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate('/quotes/new')}
                    style={{ gap: 6 }}
                >
                    <Plus size={15} />
                    New Quote
                </button>

                {/* Notifications */}
                <div style={{ position: 'relative' }} ref={dropdownRef}>
                    <button
                        className={`btn btn-ghost ${showNotifs ? 'active' : ''}`}
                        style={{ position: 'relative', width: 38, height: 38, padding: 0, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onClick={() => setShowNotifs(!showNotifs)}
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span style={{
                                position: 'absolute', top: 6, right: 6,
                                width: 10, height: 10, borderRadius: '50%',
                                background: 'var(--danger)', border: '2px solid white'
                            }} />
                        )}
                    </button>

                    {showNotifs && (
                        <div className="card shadow-lg" style={{
                            position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                            width: 320, padding: 0, zIndex: 1000,
                            overflow: 'hidden', animation: 'slideInDown 0.2s ease'
                        }}>
                            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface)' }}>
                                <span style={{ fontWeight: 800, fontSize: 14 }}>Notifications</span>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={clearNotifications}
                                        style={{ fontSize: 11, color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 4 }}
                                    >
                                        Mark all as read
                                    </button>
                                )}
                            </div>

                            <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                                {notifications.length > 0 ? (
                                    notifications.map(n => {
                                        const { Icon, color } = NOTIF_ICONS[n.type] || NOTIF_ICONS.info;
                                        return (
                                            <div
                                                key={n.id}
                                                onClick={() => markNotificationRead(n.id)}
                                                style={{
                                                    padding: '12px 16px',
                                                    borderBottom: '1px solid var(--border-light)',
                                                    cursor: 'pointer',
                                                    background: n.read ? 'transparent' : 'var(--primary-light)',
                                                    display: 'flex', gap: 12,
                                                    transition: 'background 0.2s'
                                                }}
                                                className="notif-item"
                                            >
                                                <div style={{
                                                    width: 32, height: 32, borderRadius: '50%',
                                                    background: 'white', display: 'flex',
                                                    alignItems: 'center', justifyContent: 'center',
                                                    border: `1px solid var(--border)`,
                                                    flexShrink: 0
                                                }}>
                                                    <Icon size={16} style={{ color }} />
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                        <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text)' }}>{n.title}</span>
                                                        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{n.time}</span>
                                                    </div>
                                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.4 }}>{n.message}</div>
                                                </div>
                                                {!n.read && (
                                                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', marginTop: 6 }} />
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                                        No notifications yet.
                                    </div>
                                )}
                            </div>

                            <div
                                style={{ padding: '10px', textAlign: 'center', borderTop: '1px solid var(--border)', background: 'var(--surface-2)' }}
                                onClick={() => setShowNotifs(false)}
                            >
                                <button className="btn btn-ghost btn-xs" style={{ width: '100%', fontSize: 12 }}>View all activity</button>
                            </div>
                        </div>
                    )}
                </div>

                {/* User avatar */}
                <div className="user-avatar" title={currentUser.name}>
                    {currentUser.avatar}
                </div>
            </div>
        </header>
    );
}
