import { useState, useEffect } from 'react';
import { Edit2, Trash2, AlertTriangle, CheckCircle, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DUMPSTER_SCHEDULE } from '../data/dumpsters';

const STATUS_CFG = {
    available: { cls: 'badge-success', label: 'Available', icon: CheckCircle },
    rented: { cls: 'badge-danger', label: 'Rented', icon: Trash2 },
    maintenance: { cls: 'badge-warning', label: 'Maintenance', icon: AlertTriangle },
};

const QUOTE_STATUS_CFG = {
    pending: { cls: 'badge-warning', label: 'Pending' },
    confirmed: { cls: 'badge-info', label: 'Confirmed' },
    active: { cls: 'badge-success', label: 'Active' },
    completed: { cls: 'badge-muted', label: 'Completed' },
    cancelled: { cls: 'badge-danger', label: 'Cancelled' },
};

// Generate a 21-day calendar starting today
function getDays(count = 21) {
    const days = [];
    const now = new Date('2025-02-19');
    for (let i = 0; i < count; i++) {
        const d = new Date(now);
        d.setDate(now.getDate() + i);
        days.push(d.toISOString().split('T')[0]);
    }
    return days;
}

function getBlockStatus(dumpsterId, date) {
    const match = DUMPSTER_SCHEDULE.find(s =>
        s.dumpsterId === dumpsterId && date >= s.start && date <= s.end
    );
    return match?.status || 'available';
}

export default function Dumpsters() {
    const { dumpsters, quotes, addDumpster, updateDumpster, updateDumpsterStatus, showToast } = useApp();
    const [tab, setTab] = useState('cards');
    const [sizeFilter, setSizeFilter] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        id: '',
        label: '',
        size: 20,
        dimensions: '',
        description: '',
        status: 'available',
        image: 'https://images.unsplash.com/photo-1590234900642-197cc0f576e1?auto=format&fit=crop&q=80&w=400'
    });

    const filtered = dumpsters.filter(d => sizeFilter === 'all' || String(d.size) === sizeFilter);
    const calDays = getDays(21);

    function handleStatusChange(d, newStatus) {
        updateDumpsterStatus(d.id, newStatus);
        showToast(`${d.id} status updated to ${newStatus}.`);
    }

    function handleDelete(d) {
        showToast(`${d.id} deletion simulated.`, 'info');
    }

    function openAddModal() {
        setEditingId(null);
        setFormData({
            id: `D${String(dumpsters.length + 10).padStart(3, '0')}`,
            label: 'New Dumpster',
            size: 20,
            dimensions: '22\'L x 8\'W x 4\'H',
            description: 'Heavy duty construction dumpster',
            status: 'available',
            image: 'https://images.unsplash.com/photo-1590234900642-197cc0f576e1?auto=format&fit=crop&q=80&w=400'
        });
        setShowModal(true);
    }

    function openEditModal(d) {
        setEditingId(d.id);
        setFormData({ ...d });
        setShowModal(true);
    }

    function handleSave(e) {
        e.preventDefault();
        if (editingId) {
            updateDumpster(editingId, formData);
            showToast(`Dumpster ${editingId} updated!`);
        } else {
            addDumpster({
                ...formData,
                totalRentals: 0,
                lastService: new Date().toISOString().split('T')[0],
            });
            showToast(`New dumpster ${formData.id} added!`);
        }
        setShowModal(false);
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dumpsters</h1>
                    <p className="page-subtitle">
                        {dumpsters.filter(d => d.status === 'available').length} available · {dumpsters.filter(d => d.status === 'rented').length} rented · {dumpsters.filter(d => d.status === 'maintenance').length} maintenance
                    </p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <select className="form-select" style={{ width: 140 }} value={sizeFilter} onChange={e => setSizeFilter(e.target.value)}>
                        <option value="all">All Sizes</option>
                        <option value="15">15-Yard</option>
                        <option value="20">20-Yard</option>
                        <option value="30">30-Yard</option>
                    </select>
                    <button className="btn btn-primary" onClick={openAddModal}>
                        <Plus size={16} /> Add Dumpster
                    </button>
                </div>
            </div>

            <div className="tabs">
                <button className={`tab-btn ${tab === 'cards' ? 'active' : ''}`} onClick={() => setTab('cards')}>Card View</button>
                <button className={`tab-btn ${tab === 'list' ? 'active' : ''}`} onClick={() => setTab('list')}>List View</button>
                <button className={`tab-btn ${tab === 'calendar' ? 'active' : ''}`} onClick={() => setTab('calendar')}>📅 Calendar Timeline</button>
            </div>

            {tab === 'cards' ? (
                <div className="dumpster-grid">
                    {filtered.map(d => {
                        const cfg = STATUS_CFG[d.status];
                        return (
                            <div key={d.id} className="dumpster-card">
                                <div className="dumpster-img" style={{ background: d.status === 'maintenance' ? '#FEF3C7' : d.status === 'rented' ? 'var(--danger-light)' : 'var(--surface-2)' }}>
                                    <img src={d.image} alt={d.label} />
                                </div>
                                <div className="dumpster-info">
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                                        <div className="dumpster-id">{d.id}</div>
                                        <span className={`badge ${cfg.cls}`}><span className="badge-dot" />{cfg.label}</span>
                                    </div>
                                    <div className="dumpster-name">{d.label}</div>
                                    <div className="dumpster-dims">{d.dimensions}</div>
                                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>{d.description}</div>

                                    {d.status === 'rented' && (
                                        <div style={{ marginTop: 10, padding: '8px 12px', background: 'var(--danger-light)', borderRadius: 'var(--radius-sm)', fontSize: 12 }}>
                                            📫 {d.location}<br />
                                            <span style={{ color: 'var(--text-muted)' }}>Until {d.rentalEnd} · {d.currentQuoteId}</span>
                                        </div>
                                    )}
                                    {d.status === 'maintenance' && d.maintenanceNote && (
                                        <div style={{ marginTop: 10, padding: '8px 12px', background: 'var(--warning-light)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: '#92400E' }}>
                                            ⚠️ {d.maintenanceNote}
                                        </div>
                                    )}

                                    <div style={{ marginTop: 10, display: 'flex', gap: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                                        <span>🔄 {d.totalRentals} rentals</span>
                                        <span>·</span>
                                        <span>🛠️ {d.lastService}</span>
                                    </div>
                                </div>

                                <div className="dumpster-actions">
                                    <select
                                        className="form-select"
                                        value={d.status}
                                        style={{ flex: 1, fontSize: 12.5, padding: '7px 12px' }}
                                        onChange={e => handleStatusChange(d, e.target.value)}
                                    >
                                        <option value="available">Available</option>
                                        <option value="rented">Rented</option>
                                        <option value="maintenance">Maintenance</option>
                                    </select>
                                    <button className="btn btn-ghost btn-sm" title="Edit" onClick={() => openEditModal(d)}>
                                        <Edit2 size={15} />
                                    </button>
                                    <button className="btn btn-ghost btn-sm" title="Delete" onClick={() => handleDelete(d)} style={{ color: 'var(--danger)' }}>
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : tab === 'list' ? (
                <div className="card" style={{ padding: 0 }}>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Type</th>
                                    <th>Size</th>
                                    <th>Status</th>
                                    <th>Location / Note</th>
                                    <th>History</th>
                                    <th>Service</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(d => {
                                    const cfg = STATUS_CFG[d.status];
                                    return (
                                        <tr key={d.id}>
                                            <td style={{ fontWeight: 700 }}>{d.id}</td>
                                            <td style={{ fontWeight: 600, fontSize: 13 }}>{d.label}</td>
                                            <td>{d.size}yd</td>
                                            <td><span className={`badge ${cfg.cls}`}><span className="badge-dot" />{cfg.label}</span></td>
                                            <td style={{ fontSize: 13 }}>
                                                {d.status === 'rented' ? (
                                                    <div>📫 {d.location} <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>(Until {d.rentalEnd})</span></div>
                                                ) : d.status === 'maintenance' ? (
                                                    <span style={{ color: '#92400E' }}>⚠️ {d.maintenanceNote}</span>
                                                ) : (
                                                    <span style={{ color: 'var(--text-muted)' }}>In Yard</span>
                                                )}
                                            </td>
                                            <td style={{ fontSize: 13 }}>{d.totalRentals} rentals</td>
                                            <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{d.lastService}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <select
                                                        className="form-select form-select-sm"
                                                        value={d.status}
                                                        style={{ width: 110, fontSize: 12 }}
                                                        onChange={e => handleStatusChange(d, e.target.value)}
                                                    >
                                                        <option value="available">Available</option>
                                                        <option value="rented">Rented</option>
                                                        <option value="maintenance">Maintenance</option>
                                                    </select>
                                                    <button className="btn btn-ghost btn-xs" onClick={() => openEditModal(d)}><Edit2 size={13} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* Calendar Timeline */
                <div className="card">
                    <div className="card-header">
                        <div>
                            <div className="card-title">Availability Calendar</div>
                            <div className="card-subtitle">21-day view starting Feb 19, 2025</div>
                        </div>
                        <div style={{ display: 'flex', gap: 10, fontSize: 12, flexWrap: 'wrap' }}>
                            {[['available', '#D1FAE5', 'Available'], ['rented', 'var(--danger-light)', 'Rented'], ['maintenance', '#FEF3C7', 'Maintenance'], ['scheduled', '#EDE9FE', 'Scheduled']].map(([k, bg, label]) => (
                                <span key={k} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                    <span style={{ width: 14, height: 14, borderRadius: 3, background: bg, display: 'inline-block' }} />
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <div style={{ minWidth: 700 }}>
                            <div style={{ display: 'flex', gap: 2, marginLeft: 70, marginBottom: 4 }}>
                                {calDays.map(d => (
                                    <div key={d} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, minWidth: 20 }}>
                                        {new Date(d + 'T12:00:00').getDate()}
                                    </div>
                                ))}
                            </div>

                            {filtered.map(d => (
                                <div key={d.id} className="calendar-row">
                                    <div className="calendar-label">{d.id}</div>
                                    {calDays.map(date => {
                                        const s = getBlockStatus(d.id, date);
                                        return (
                                            <div
                                                key={date}
                                                className={`cal-block ${s}`}
                                                title={`${d.id} · ${date} · ${s}`}
                                                style={{ minWidth: 20, cursor: 'default' }}
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Rental History Section */}
            <div className="card" style={{ marginTop: 24 }}>
                <div className="card-header">
                    <div>
                        <div className="card-title">Dumpsters Rental History</div>
                        <div className="card-subtitle">
                            {sizeFilter === 'all'
                                ? 'Showing history for all dumpster sizes'
                                : `Showing history for ${sizeFilter}-Yard units only`}
                        </div>
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Dumpster</th>
                                <th>Quote ID</th>
                                <th>Client</th>
                                <th>Duration</th>
                                <th>Location</th>
                                <th>Waste Type</th>
                                <th>Status</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {quotes
                                // Filter quotes that have a dumpster assigned and match size filter if applicable
                                .filter(q => {
                                    // Match size if filter is active
                                    const sizeMatch = sizeFilter === 'all' ||
                                        q.items?.some(i => String(i.size) === sizeFilter) ||
                                        String(q.dumpsterSize) === sizeFilter;

                                    // Only show quotes that actually have a dumpster assigned (active or completed)
                                    return sizeMatch && (q.dumpsterId || q.items?.some(i => i.dumpsterId));
                                })
                                .map(q => {
                                    const cfg = QUOTE_STATUS_CFG[q.status] || { label: q.status, cls: 'badge-muted' };
                                    // Extract the specific dumpster IDs used in this quote
                                    const assignedIds = q.items?.map(i => i.dumpsterId).filter(Boolean).join(', ') || q.dumpsterId || 'N/A';

                                    return (
                                        <tr key={q.id}>
                                            <td style={{ fontWeight: 700 }}>{assignedIds}</td>
                                            <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{q.id}</td>
                                            <td>{q.clientName}</td>
                                            <td style={{ fontSize: 13 }}>{q.rentalStart} · {q.estimatedDays}d</td>
                                            <td style={{ fontSize: 13 }}>{q.city}</td>
                                            <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{q.wasteType}</td>
                                            <td><span className={`badge ${cfg.cls}`}><span className="badge-dot" />{cfg.label}</span></td>
                                            <td style={{ fontWeight: 700 }}>${q.pricing.total.toLocaleString()}</td>
                                        </tr>
                                    );
                                })}
                            {quotes.filter(q => q.dumpsterId || q.items?.some(i => i.dumpsterId)).length === 0 && (
                                <tr>
                                    <td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                                        No rental history found for the selected criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: 500, padding: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 800 }}>{editingId ? 'Edit Dumpster' : 'Add New Dumpster'}</h2>
                            <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">ID *</label>
                                    <input className="form-input" value={formData.id} onChange={e => setFormData({ ...formData, id: e.target.value })} placeholder="D011" disabled={!!editingId} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Size (Yards) *</label>
                                    <select className="form-select" value={formData.size} onChange={e => setFormData({ ...formData, size: Number(e.target.value) })} required>
                                        <option value={15}>15-Yard</option>
                                        <option value={20}>20-Yard</option>
                                        <option value={30}>30-Yard</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Label *</label>
                                <input className="form-input" value={formData.label} onChange={e => setFormData({ ...formData, label: e.target.value })} placeholder="Residential Standard" required />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Dimensions</label>
                                <input className="form-input" value={formData.dimensions} onChange={e => setFormData({ ...formData, dimensions: e.target.value })} placeholder="22'L x 8'W x 4'H" />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea className="form-input" style={{ minHeight: 80 }} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} placeholder="Brief description of usage..." />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Image URL</label>
                                <input className="form-input" value={formData.image} onChange={e => setFormData({ ...formData, image: e.target.value })} placeholder="https://..." />
                            </div>

                            <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editingId ? 'Save Changes' : 'Create Dumpster'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
