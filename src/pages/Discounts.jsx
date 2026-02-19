import { useState } from 'react';
import { Save, Lock, Plus, X, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Discounts() {
    const { role, pricingConfig, savePricingConfig, showToast } = useApp();
    const [discounts, setDiscounts] = useState({ ...pricingConfig.discounts });
    const [showAddModal, setShowAddModal] = useState(false);
    const [newDiscount, setNewDiscount] = useState({
        key: '',
        label: '',
        type: 'pct',
        value: 5,
        enabled: true
    });

    if (role !== 'admin') {
        return (
            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                <Lock size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>Admin Access Only</h2>
                <p style={{ color: 'var(--text-muted)' }}>Switch to Admin role to access Discounts.</p>
            </div>
        );
    }

    function update(key, field, val) {
        setDiscounts(prev => ({ ...prev, [key]: { ...prev[key], [field]: val } }));
    }

    function removeDiscount(key) {
        if (['company', 'multiDumpster', 'longTerm', 'returnedClient'].includes(key)) {
            showToast('Cannot delete system-defined discounts.', 'warning');
            return;
        }
        const updated = { ...discounts };
        delete updated[key];
        setDiscounts(updated);
    }

    function handleSave() {
        savePricingConfig({ ...pricingConfig, discounts });
    }

    function handleAddDiscount(e) {
        e.preventDefault();
        const key = newDiscount.key.replace(/\s+/g, '').toLowerCase();
        if (!key || discounts[key]) {
            showToast('Discount ID must be unique and non-empty.', 'error');
            return;
        }
        setDiscounts(prev => ({
            ...prev,
            [key]: {
                label: newDiscount.label,
                type: newDiscount.type,
                value: newDiscount.value,
                enabled: newDiscount.enabled
            }
        }));
        setShowAddModal(false);
        setNewDiscount({ key: '', label: '', type: 'pct', value: 5, enabled: true });
        showToast('New discount rule added! (Click Save to persist)', 'info');
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Discount Rules</h1>
                    <p className="page-subtitle">Enable or disable automatic discounts applied during quote generation</p>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <span className="admin-only-badge"><Lock size={10} /> Admin Only</span>
                    <button className="btn btn-secondary" onClick={() => setShowAddModal(true)}><Plus size={16} /> Add New</button>
                    <button className="btn btn-primary" onClick={handleSave}><Save size={15} /> Save Changes</button>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {Object.entries(discounts).map(([key, d]) => (
                    <div key={key} className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                        {/* Toggle */}
                        <button
                            onClick={() => update(key, 'enabled', !d.enabled)}
                            style={{
                                background: d.enabled ? 'var(--primary)' : 'var(--border-2)',
                                border: 'none',
                                width: 52, height: 28,
                                borderRadius: 14,
                                cursor: 'pointer',
                                position: 'relative',
                                transition: 'background var(--trans)',
                                flexShrink: 0,
                            }}
                        >
                            <span style={{
                                position: 'absolute',
                                top: 3, left: d.enabled ? 26 : 3,
                                width: 22, height: 22,
                                borderRadius: '50%',
                                background: '#fff',
                                boxShadow: '0 1px 4px rgba(0,0,0,.2)',
                                transition: 'left var(--trans)',
                            }} />
                        </button>

                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: 15 }}>{d.label}</div>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                                {key === 'company' && 'Applied automatically when client type is "Company"'}
                                {key === 'multiDumpster' && 'Applied when 2 or more dumpsters are ordered in a single quote'}
                                {key === 'longTerm' && 'Applied when rental duration exceeds 30 days'}
                                {key === 'returnedClient' && 'Applied to existing clients with previous quote history'}
                                {!['company', 'multiDumpster', 'longTerm', 'returnedClient'].includes(key) && 'Custom manual/automatic rule'}
                            </div>
                        </div>

                        {/* Value & Type */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: '1.5px solid var(--border-2)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                            <select
                                value={d.type || 'pct'}
                                onChange={e => update(key, 'type', e.target.value)}
                                disabled={!d.enabled}
                                style={{
                                    padding: '8px 4px 8px 10px',
                                    border: 'none',
                                    background: 'var(--surface-2)',
                                    fontSize: 14,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    outline: 'none'
                                }}
                            >
                                <option value="pct">%</option>
                                <option value="amount">$</option>
                            </select>
                            <input
                                type="number"
                                min="0"
                                value={d.value !== undefined ? d.value : d.pct}
                                onChange={e => update(key, 'value', Number(e.target.value))}
                                disabled={!d.enabled}
                                style={{
                                    width: 70,
                                    padding: '8px 10px',
                                    border: 'none',
                                    borderLeft: '1.5px solid var(--border-2)',
                                    fontSize: 16,
                                    fontWeight: 700,
                                    textAlign: 'center',
                                    opacity: d.enabled ? 1 : 0.5,
                                    outline: 'none',
                                    fontFamily: 'inherit',
                                }}
                            />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <span className={`badge ${d.enabled ? 'badge-success' : 'badge-muted'}`}>
                                <span className="badge-dot" />
                                {d.enabled ? 'Enabled' : 'Disabled'}
                            </span>

                            {!['company', 'multiDumpster', 'longTerm', 'returnedClient'].includes(key) && (
                                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)', padding: 6 }} onClick={() => removeDiscount(key)}>
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="card" style={{ marginTop: 20, background: 'var(--primary-light)' }}>
                <div style={{ fontSize: 13.5, color: 'var(--primary-darker)', lineHeight: 1.6 }}>
                    <strong>💰 How discounts work:</strong> Discounts are applied to the base rental rate only (not to extra days, distance fees, or Act-90 fees).
                    Multiple discounts stack additively. Changes take effect on new quotes immediately.
                </div>
            </div>

            {/* Add Discount Modal */}
            {showAddModal && (
                <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: 400, padding: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 800 }}>Create Discount Rule</h2>
                            <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setShowAddModal(false)}><X size={20} /></button>
                        </div>

                        <form onSubmit={handleAddDiscount} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div className="form-group">
                                <label className="form-label">Internal Code (Unique) *</label>
                                <input
                                    className="form-input"
                                    value={newDiscount.key}
                                    onChange={e => setNewDiscount({ ...newDiscount, key: e.target.value })}
                                    placeholder="e.g. seasonal_promo"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Display Name *</label>
                                <input
                                    className="form-input"
                                    value={newDiscount.label}
                                    onChange={e => setNewDiscount({ ...newDiscount, label: e.target.value })}
                                    placeholder="e.g. Winter Sale"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Discount Value *</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: '1.5px solid var(--border-2)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                                    <select
                                        className="form-select"
                                        style={{ width: 'auto', border: 'none', background: 'var(--surface-2)', borderRight: '1.5px solid var(--border-2)', borderRadius: 0 }}
                                        value={newDiscount.type}
                                        onChange={e => setNewDiscount({ ...newDiscount, type: e.target.value })}
                                    >
                                        <option value="pct">Percentage (%)</option>
                                        <option value="amount">Flat Amount ($)</option>
                                    </select>
                                    <input
                                        type="number"
                                        className="form-input"
                                        style={{ flex: 1, border: 'none', borderRadius: 0 }}
                                        min="0"
                                        value={newDiscount.value}
                                        onChange={e => setNewDiscount({ ...newDiscount, value: Number(e.target.value) })}
                                        required
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Add Rule</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
