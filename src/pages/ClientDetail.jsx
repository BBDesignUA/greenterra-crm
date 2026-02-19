import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, MapPin, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STATUS_CFG = {
    pending: { cls: 'badge-warning', label: 'Pending' },
    confirmed: { cls: 'badge-info', label: 'Confirmed' },
    active: { cls: 'badge-success', label: 'Active' },
    completed: { cls: 'badge-muted', label: 'Completed' },
    cancelled: { cls: 'badge-danger', label: 'Cancelled' },
};

export default function ClientDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { clients, quotes } = useApp();

    const client = clients.find(c => c.id === id);
    if (!client) return (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <p>Client not found.</p>
            <button className="btn btn-secondary" onClick={() => navigate('/clients')} style={{ marginTop: 16 }}>Back</button>
        </div>
    );

    const clientQuotes = quotes.filter(q => q.clientId === id);
    const totalSpend = clientQuotes.filter(q => q.status !== 'cancelled').reduce((a, q) => a + q.pricing.total, 0);

    return (
        <div>
            <div className="page-header">
                <div>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/clients')} style={{ marginBottom: 6 }}>
                        <ArrowLeft size={14} /> Back to Clients
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 50, height: 50, borderRadius: 'var(--radius)', background: 'var(--primary)', color: '#fff', fontWeight: 800, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {client.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                            <h1 className="page-title">{client.name}</h1>
                            <p className="page-subtitle">{client.type === 'company' ? 'Company' : 'Residential'} · Client since {client.createdAt}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
                <div className="stat-card">
                    <div className="stat-icon blue"><FileText size={20} /></div>
                    <div><div className="stat-value">{clientQuotes.length}</div><div className="stat-label">Total Quotes</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green"><FileText size={20} /></div>
                    <div><div className="stat-value">{clientQuotes.filter(q => q.status === 'active').length}</div><div className="stat-label">Active Rentals</div></div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon orange"><FileText size={20} /></div>
                    <div><div className="stat-value">${totalSpend.toLocaleString()}</div><div className="stat-label">Total Spend</div></div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 20 }}>
                {/* Profile */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 14 }}>Contact Info</div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                <Phone size={15} style={{ color: 'var(--text-muted)' }} />
                                {client.phone}
                            </div>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                                <Mail size={15} style={{ color: 'var(--text-muted)' }} />
                                {client.email}
                            </div>
                            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                                <MapPin size={15} style={{ color: 'var(--text-muted)', flexShrink: 0, marginTop: 2 }} />
                                <span>{client.address}<br />{client.city}, {client.county} {client.zipCode}</span>
                            </div>
                        </div>
                    </div>

                    {client.contactPersons && (
                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 14 }}>Contact Persons</div>
                            {client.contactPersons.map((p, i) => (
                                <div key={i} style={{ marginBottom: i < client.contactPersons.length - 1 ? 14 : 0, paddingBottom: i < client.contactPersons.length - 1 ? 14 : 0, borderBottom: i < client.contactPersons.length - 1 ? '1px solid var(--border)' : 'none' }}>
                                    <div style={{ fontWeight: 700 }}>{p.name}</div>
                                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 6 }}>{p.title}</div>
                                    <div style={{ fontSize: 12.5 }}>{p.phone} · {p.email}</div>
                                </div>
                            ))}
                        </div>
                    )}

                    {client.notes && (
                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 10 }}>Notes</div>
                            <p style={{ fontSize: 13.5, color: 'var(--text-2)', lineHeight: 1.6 }}>{client.notes}</p>
                        </div>
                    )}
                </div>

                {/* Rental History */}
                <div className="card" style={{ padding: 0 }}>
                    <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
                        <div className="card-title">Rental History</div>
                    </div>
                    <div className="table-wrap" style={{ border: 'none' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Quote ID</th>
                                    <th>Size</th>
                                    <th>Days</th>
                                    <th>Location</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {clientQuotes.length === 0 ? (
                                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No rental history yet.</td></tr>
                                ) : clientQuotes.map(q => {
                                    const cfg = STATUS_CFG[q.status];
                                    return (
                                        <tr key={q.id} onClick={() => navigate(`/quotes/${q.id}`)}>
                                            <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{q.id}</td>
                                            <td>{q.items?.map(i => `${i.quantity} × ${i.size}-yd`).join(', ') || 'N/A'}</td>
                                            <td>{q.estimatedDays}d</td>
                                            <td style={{ color: 'var(--text-muted)' }}>{q.city}</td>
                                            <td style={{ fontWeight: 700 }}>${q.pricing.total.toLocaleString()}</td>
                                            <td>{cfg && <span className={`badge ${cfg.cls}`}><span className="badge-dot" />{cfg.label}</span>}</td>
                                            <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{q.createdAt}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
