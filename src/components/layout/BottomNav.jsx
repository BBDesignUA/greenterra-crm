import { NavLink } from 'react-router-dom';
import { FileText, Users, Trash2 } from 'lucide-react';

export default function BottomNav() {
    const navItems = [
        { to: '/quotes', icon: FileText, label: 'Quotes' },
        { to: '/clients', icon: Users, label: 'Clients' },
        { to: '/dumpsters', icon: Trash2, label: 'Dumpsters' },
    ];

    return (
        <nav className="mobile-bottom-nav">
            {navItems.map((item) => {
                const Icon = item.icon;
                return (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
                    >
                        <Icon size={20} />
                        <span className="mobile-nav-label">{item.label}</span>
                    </NavLink>
                );
            })}
        </nav>
    );
}
