import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STATUS_CFG = {
    pending: { cls: 'badge-warning', label: 'Pending' },
    confirmed: { cls: 'badge-info', label: 'Confirmed' },
    active: { cls: 'badge-success', label: 'Active' },
    completed: { cls: 'badge-muted', label: 'Completed' },
    cancelled: { cls: 'badge-danger', label: 'Cancelled' },
    draft: { cls: 'badge-muted', label: 'Draft' },
};

export default function Quotes() {
    const { quotes } = useApp();
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const filtered = quotes.filter(q => {
        const matchSearch = q.clientName.toLowerCase().includes(search.toLowerCase()) ||
            q.id.toLowerCase().includes(search.toLowerCase()) ||
            q.city.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || q.status === statusFilter;
        return matchSearch && matchStatus;
    });

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Quotes</h1>
                    <p className="page-subtitle">{quotes.length} total quotes - {quotes.filter(q => ['pending', 'confirmed'].includes(q.status)).length} open</p>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/quotes/new')}>
                    <Plus size={16} /> New Quote
                </button>
            </div>

            {/* Filters */}
            <div className="filter-bar">
                <div className="search-input-wrap">
                    <Search />
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Search by client, quote ID, or city..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="form-select"
                    style={{ width: 160 }}
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Quote ID</th>
                                <th>Client</th>
                                <th>Type</th>
                                <th>Size / Qty</th>
                                <th>Location</th>
                                <th>Days</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={9} style={{ textAlign: 'center', padding: '48px 24px', color: 'var(--text-muted)' }}>
                                        No quotes match your filters.
                                    </td>
                                </tr>
                            ) : filtered.map(q => {
                                const cfg = STATUS_CFG[q.status] || STATUS_CFG.draft;
                                return (
                                    <tr key={q.id} onClick={() => navigate(`/quotes/${q.id}`)}>
                                        <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{q.id}</td>
                                        <td style={{ fontWeight: 600 }}>{q.clientName}</td>
                                        <td>
                                            <span className={`badge ${q.clientType === 'company' ? 'badge-primary' : 'badge-muted'}`}>
                                                {q.clientType}
                                            </span>
                                        </td>
                                        <td>{q.items?.map(i => `${i.quantity} × ${i.size}-yd`).join(', ') || 'N/A'}</td>
                                        <td style={{ color: 'var(--text-muted)' }}>{q.city}, {q.county.split(' ')[0]}</td>
                                        <td>{q.estimatedDays}d</td>
                                        <td style={{ fontWeight: 700 }}>${q.pricing.total.toLocaleString()}</td>
                                        <td><span className={`badge ${cfg.cls}`}><span className="badge-dot" />{cfg.label}</span></td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{q.createdAt}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <div style={{ marginTop: 12, fontSize: 12.5, color: 'var(--text-muted)', textAlign: 'right' }}>
                Showing {filtered.length} of {quotes.length} quotes
            </div>
        </div>
    );
}
