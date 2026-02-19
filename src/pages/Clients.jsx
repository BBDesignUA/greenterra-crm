import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, User, Building2, Phone, Mail, MapPin, FileText, X, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Clients() {
    const { clients, quotes, addClient, showToast } = useApp();
    const navigate = useNavigate();
    const [tab, setTab] = useState('individual');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);

    // New Client State
    const [newName, setNewName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newPhone, setNewPhone] = useState('');
    const [newType, setNewType] = useState('individual');
    const [newCity, setNewCity] = useState('');
    const [newCounty, setNewCounty] = useState('Bucks County');
    const [newAddress, setNewAddress] = useState('');
    const [newLeadSource, setNewLeadSource] = useState('Facebook Ads');
    const [newContacts, setNewContacts] = useState([{ name: '', title: '', phone: '', email: '' }]);

    const filtered = clients.filter(c =>
        c.type === tab &&
        (c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.city.toLowerCase().includes(search.toLowerCase()) ||
            c.county.toLowerCase().includes(search.toLowerCase()))
    );

    function getClientQuoteCount(clientId) {
        return quotes.filter(q => q.clientId === clientId).length;
    }

    function handleAddClient(e) {
        e.preventDefault();
        const id = `C${String(clients.length + 1).padStart(3, '0')}`;
        const newClient = {
            id,
            type: newType,
            name: newName,
            email: newEmail,
            phone: newPhone,
            address: newAddress,
            city: newCity,
            county: newCounty,
            createdAt: new Date().toISOString().split('T')[0],
            rentalCount: 0,
            leadSource: newLeadSource,
            notes: '',
            contactPersons: newType === 'company' ? newContacts.filter(c => c.name) : undefined
        };
        addClient(newClient);
        showToast(`Client ${newName} added successfully!`);
        setShowModal(false);
        // Clear form
        setNewName(''); setNewEmail(''); setNewPhone(''); setNewCity(''); setNewAddress('');
        setNewContacts([{ name: '', title: '', phone: '', email: '' }]);
    }

    function addContactRow() {
        setNewContacts([...newContacts, { name: '', title: '', phone: '', email: '' }]);
    }

    function updateContactRow(idx, field, val) {
        const next = [...newContacts];
        next[idx][field] = val;
        setNewContacts(next);
    }

    function removeContactRow(idx) {
        if (newContacts.length > 1) {
            setNewContacts(newContacts.filter((_, i) => i !== idx));
        }
    }

    return (
        <div>
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 className="page-title">Clients</h1>
                    <p className="page-subtitle">{clients.length} total clients - {clients.filter(c => c.type === 'individual').length} residential, {clients.filter(c => c.type === 'company').length} companies</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={16} /> Add Client
                </button>
            </div>

            <div className="tabs">
                <button className={`tab-btn ${tab === 'individual' ? 'active' : ''}`} onClick={() => setTab('individual')}>
                    <User size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    Residential ({clients.filter(c => c.type === 'individual').length})
                </button>
                <button className={`tab-btn ${tab === 'company' ? 'active' : ''}`} onClick={() => setTab('company')}>
                    <Building2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    Companies ({clients.filter(c => c.type === 'company').length})
                </button>
            </div>

            <div className="filter-bar">
                <div className="search-input-wrap">
                    <Search />
                    <input
                        className="search-input"
                        placeholder={`Search ${tab === 'individual' ? 'residential' : 'company'} clients...`}
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {tab === 'individual' ? (
                <div className="card" style={{ padding: 0 }}>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Contact</th>
                                    <th>Location</th>
                                    <th>County</th>
                                    <th>Quotes</th>
                                    <th>Since</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(c => (
                                    <tr key={c.id} onClick={() => navigate(`/clients/${c.id}`)}>
                                        <td style={{ fontWeight: 700 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary-dark)', fontWeight: 800, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    {c.name.split(' ').map(n => n[0]).join('')}
                                                </div>
                                                {c.name}
                                            </div>
                                        </td>
                                        <td style={{ fontSize: 12.5 }}>
                                            <div>{c.phone}</div>
                                            <div style={{ color: 'var(--text-muted)' }}>{c.email}</div>
                                        </td>
                                        <td style={{ color: 'var(--text-muted)' }}>{c.city}</td>
                                        <td><span className="badge badge-muted">{c.county.split(' ')[0]}</span></td>
                                        <td style={{ fontWeight: 700 }}>{getClientQuoteCount(c.id)}</td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{c.createdAt}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                    {filtered.map(c => (
                        <div key={c.id} className="card" style={{ cursor: 'pointer', transition: 'transform var(--trans), box-shadow var(--trans)' }}
                            onClick={() => navigate(`/clients/${c.id}`)}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
                        >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
                                <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-sm)', background: 'var(--primary)', color: '#fff', fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    {c.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: 15 }}>{c.name}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{c.city}, {c.county}</div>
                                </div>
                                <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--primary)' }}>{c.rentalCount}</div>
                                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>rentals</div>
                                </div>
                            </div>

                            <hr className="section-divider" style={{ margin: '12px 0' }} />

                            <div style={{ marginBottom: 10 }}>
                                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.04em', color: 'var(--text-muted)', marginBottom: 8 }}>Contacts</div>
                                {c.contactPersons && c.contactPersons.length > 0 ? c.contactPersons.map((p, i) => (
                                    <div key={i} style={{ fontSize: 13, display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                        <span style={{ fontWeight: 600 }}>{p.name} <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>· {p.title}</span></span>
                                        <span style={{ color: 'var(--text-muted)' }}>{p.phone}</span>
                                    </div>
                                )) : (
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>No contacts listed</div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: 8 }}>
                                <span className="badge badge-primary"><FileText size={10} />&nbsp;{getClientQuoteCount(c.id)} quotes</span>
                                <span className="badge badge-muted">{c.county?.split(' ')[0] || 'N/A'}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* All Activity Section */}
            <div style={{ marginTop: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div>
                        <h2 style={{ fontSize: 18, fontWeight: 800 }}>All Activity</h2>
                        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Latest interactions across all clients</p>
                    </div>
                </div>

                <div className="card" style={{ padding: 0 }}>
                    <div className="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Client</th>
                                    <th>Action</th>
                                    <th>Quote ID</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quotes.slice(0, 8).map((q, idx) => (
                                    <tr key={idx} onClick={() => navigate(`/quotes/${q.id}`)}>
                                        <td style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>{q.createdAt}</td>
                                        <td style={{ fontWeight: 600 }}>{q.clientName || 'Unknown'}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                {q.status === 'confirmed' ? 'Quote Confirmed' : q.status === 'active' ? 'Rental Started' : 'Quote Created'}
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{q.id}</td>
                                        <td>
                                            <span className={`badge ${q.status === 'active' ? 'badge-success' :
                                                q.status === 'confirmed' ? 'badge-info' :
                                                    q.status === 'pending' ? 'badge-warning' : 'badge-muted'
                                                }`}>
                                                <span className="badge-dot" />
                                                {q.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: 500, padding: 24 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ fontSize: 18, fontWeight: 800 }}>Add New Client</h2>
                            <button className="btn btn-ghost" style={{ padding: 4 }} onClick={() => setShowModal(false)}><X size={20} /></button>
                        </div>

                        <form onSubmit={handleAddClient} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <div className="form-group">
                                <label className="form-label">Client Type</label>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    {['individual', 'company'].map(t => (
                                        <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>
                                            <input type="radio" name="newClientType" value={t} checked={newType === t} onChange={() => setNewType(t)} />
                                            {t === 'individual' ? 'Residential' : 'Company'}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">{newType === 'individual' ? 'Full Name' : 'Company Name'} *</label>
                                <input className="form-input" value={newName} onChange={e => setNewName(e.target.value)} placeholder={newType === 'individual' ? 'John Doe' : 'ACME Inc.'} required />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Phone</label>
                                    <input className="form-input" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="215-555-0000" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email</label>
                                    <input className="form-input" type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="email@example.com" />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Street Address</label>
                                <input className="form-input" value={newAddress} onChange={e => setNewAddress(e.target.value)} placeholder="123 Main St" />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">City</label>
                                    <input className="form-input" value={newCity} onChange={e => setNewCity(e.target.value)} placeholder="Doylestown" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">County</label>
                                    <select className="form-select" value={newCounty} onChange={e => setNewCounty(e.target.value)}>
                                        <option>Bucks County</option>
                                        <option>Montgomery County</option>
                                        <option>Chester County</option>
                                        <option>Lehigh County</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Lead Source</label>
                                <select className="form-select" value={newLeadSource} onChange={e => setNewLeadSource(e.target.value)}>
                                    <option>Facebook Ads</option>
                                    <option>Google Ads</option>
                                    <option>Website leads</option>
                                    <option>Calls</option>
                                    <option>Emails</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            {newType === 'company' && (
                                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 4 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                        <div className="form-label" style={{ marginBottom: 0 }}>Company Contacts</div>
                                        <button type="button" className="btn btn-ghost btn-sm" onClick={addContactRow} style={{ color: 'var(--primary)', fontWeight: 700 }}>
                                            <Plus size={14} /> Add Contact
                                        </button>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                        {newContacts.map((c, i) => (
                                            <div key={i} style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 'var(--radius-sm)', position: 'relative' }}>
                                                {newContacts.length > 1 && (
                                                    <button type="button" onClick={() => removeContactRow(i)} style={{ position: 'absolute', top: 4, right: 4, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>&times;</button>
                                                )}
                                                <div className="form-row" style={{ marginBottom: 8 }}>
                                                    <input className="form-input form-input-sm" style={{ padding: '6px 10px', fontSize: 13 }} value={c.name} onChange={e => updateContactRow(i, 'name', e.target.value)} placeholder="Contact Name" />
                                                    <input className="form-input form-input-sm" style={{ padding: '6px 10px', fontSize: 13 }} value={c.title} onChange={e => updateContactRow(i, 'title', e.target.value)} placeholder="Title (e.g. Foreman)" />
                                                </div>
                                                <div className="form-row">
                                                    <input className="form-input form-input-sm" style={{ padding: '6px 10px', fontSize: 13 }} value={c.phone} onChange={e => updateContactRow(i, 'phone', e.target.value)} placeholder="Phone" />
                                                    <input className="form-input form-input-sm" style={{ padding: '6px 10px', fontSize: 13 }} value={c.email} onChange={e => updateContactRow(i, 'email', e.target.value)} placeholder="Email" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={!newName}>Create Client</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
