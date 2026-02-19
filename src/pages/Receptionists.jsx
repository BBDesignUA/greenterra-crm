import { useState } from 'react';
import { Plus, Lock, Edit2, UserX, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Receptionists() {
    const { role, receptionists, addReceptionist, updateReceptionist, showToast } = useApp();
    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'receptionist' });

    if (role !== 'admin') {
        return (
            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                <Lock size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>Admin Access Only</h2>
                <p style={{ color: 'var(--text-muted)' }}>Switch to Admin role to manage staff.</p>
            </div>
        );
    }

    function openAdd() {
        setForm({ name: '', email: '', phone: '', role: 'receptionist' });
        setEditId(null);
        setShowModal(true);
    }

    function openEdit(r) {
        setForm({ name: r.name, email: r.email, phone: r.phone, role: r.role });
        setEditId(r.id);
        setShowModal(true);
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (editId) {
            updateReceptionist(editId, form);
            showToast(`${form.name}'s profile updated.`);
        } else {
            const newRec = {
                id: `rec-${Date.now()}`,
                ...form,
                status: 'active',
                createdAt: new Date().toISOString().split('T')[0],
                lastLogin: 'â€”',
                avatar: form.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase(),
            };
            addReceptionist(newRec);
            showToast(`${form.name} added to the team.`);
        }
        setShowModal(false);
    }

    function handleDeactivate(r) {
        const newStatus = r.status === 'active' ? 'inactive' : 'active';
        updateReceptionist(r.id, { status: newStatus });
        showToast(`${r.name} is now ${newStatus}.`, 'info');
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Receptionists</h1>
                    <p className="page-subtitle">Manage CRM staff accounts</p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className="admin-only-badge"><Lock size={10} /> Admin Only</span>
                    <button className="btn btn-primary" onClick={openAdd}><Plus size={15} /> Add Staff</button>
                </div>
            </div>

            <div className="card" style={{ padding: 0 }}>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Staff</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Last Login</th>
                                <th>Since</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {receptionists.map(r => (
                                <tr key={r.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: r.role === 'admin' ? 'var(--primary)' : 'var(--info-light)', color: r.role === 'admin' ? '#fff' : 'var(--info)', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                {r.avatar}
                                            </div>
                                            <span style={{ fontWeight: 700 }}>{r.name}</span>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-muted)' }}>{r.email}</td>
                                    <td style={{ color: 'var(--text-muted)' }}>{r.phone}</td>
                                    <td>
                                        <span className={`badge ${r.role === 'admin' ? 'badge-primary' : 'badge-muted'}`}>
                                            {r.role}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${r.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                                            <span className="badge-dot" />{r.status}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{r.lastLogin}</td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{r.createdAt}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button className="btn btn-ghost btn-sm" onClick={() => openEdit(r)} title="Edit">
                                                <Edit2 size={14} />
                                            </button>
                                            <button
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => handleDeactivate(r)}
                                                title={r.status === 'active' ? 'Deactivate' : 'Activate'}
                                                style={{ color: r.status === 'active' ? 'var(--danger)' : 'var(--success)' }}
                                            >
                                                {r.status === 'active' ? <UserX size={14} /> : <Check size={14} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
                    <div className="modal">
                        <div className="modal-header">
                            <div className="modal-title">{editId ? 'Edit Staff' : 'Add New Staff'}</div>
                            <button className="btn btn-ghost" onClick={() => setShowModal(false)}><X size={18} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Full Name *</label>
                                    <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Jane Smith" />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Email *</label>
                                        <input className="form-input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Phone</label>
                                        <input className="form-input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="215-555-0000" />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Role</label>
                                    <select className="form-select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                                        <option value="receptionist">Receptionist</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editId ? 'Save Changes' : 'Add Staff'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
