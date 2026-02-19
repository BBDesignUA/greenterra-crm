import { useState, useEffect } from 'react';
import { Save, Bell, Shield, Globe, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Settings() {
    const { companyInfo, updateCompanyInfo, showToast } = useApp();
    const [localCompanyInfo, setLocalCompanyInfo] = useState({ ...companyInfo });
    const [notifs, setNotifs] = useState({
        newQuote: true,
        quoteConfirmed: true,
        rentalOverdue: false,
        maintenanceAlert: true,
    });

    const notifLabels = {
        newQuote: 'New quote received',
        quoteConfirmed: 'Quote confirmed by client',
        rentalOverdue: 'Rental overdue alert',
        maintenanceAlert: 'Dumpster maintenance reminder',
    };

    function handleSave() {
        updateCompanyInfo(localCompanyInfo);
        showToast('Settings saved!');
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Settings</h1>
                    <p className="page-subtitle">CRM configuration and preferences</p>
                </div>
                <button className="btn btn-primary" onClick={handleSave}><Save size={15} /> Save Changes</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {/* Company Info */}
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <div className="stat-icon green" style={{ width: 36, height: 36 }}><Globe size={18} /></div>
                        <div className="card-title">Company Information</div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div className="form-group">
                            <label className="form-label">Company Name</label>
                            <input
                                className="form-input"
                                value={localCompanyInfo.name}
                                onChange={e => setLocalCompanyInfo({ ...localCompanyInfo, name: e.target.value })}
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Phone</label>
                                <input
                                    className="form-input"
                                    value={localCompanyInfo.phone}
                                    onChange={e => setLocalCompanyInfo({ ...localCompanyInfo, phone: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input
                                    className="form-input"
                                    value={localCompanyInfo.email}
                                    onChange={e => setLocalCompanyInfo({ ...localCompanyInfo, email: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">HQ Location</label>
                            <input
                                className="form-input"
                                value={localCompanyInfo.location}
                                onChange={e => setLocalCompanyInfo({ ...localCompanyInfo, location: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">PA Act-90 License</label>
                            <input
                                className="form-input"
                                value={localCompanyInfo.license}
                                onChange={e => setLocalCompanyInfo({ ...localCompanyInfo, license: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Service Counties</label>
                            <input
                                className="form-input"
                                value={localCompanyInfo.counties}
                                onChange={e => setLocalCompanyInfo({ ...localCompanyInfo, counties: e.target.value })}
                            />
                        </div>
                    </div>

                    <div style={{ marginTop: 16, padding: '10px 14px', background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)', fontSize: 12.5, color: 'var(--primary-darker)' }}>
                        đźŚż Updates to company info will be reflected on all new quotes and invoices.
                    </div>
                </div>

                {/* Notifications */}
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <div className="stat-icon orange" style={{ width: 36, height: 36 }}><Bell size={18} /></div>
                        <div className="card-title">Notification Preferences</div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {Object.entries(notifs).map(([key, enabled]) => (
                            <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: 13.5, fontWeight: 500 }}>{notifLabels[key]}</span>
                                <button
                                    onClick={() => setNotifs(n => ({ ...n, [key]: !n[key] }))}
                                    style={{
                                        background: enabled ? 'var(--primary)' : 'var(--border-2)',
                                        border: 'none',
                                        width: 48, height: 26,
                                        borderRadius: 13,
                                        cursor: 'pointer',
                                        position: 'relative',
                                        transition: 'background var(--trans)',
                                        flexShrink: 0,
                                    }}
                                >
                                    <span style={{
                                        position: 'absolute',
                                        top: 3, left: enabled ? 23 : 3,
                                        width: 20, height: 20,
                                        borderRadius: '50%',
                                        background: '#fff',
                                        boxShadow: '0 1px 3px rgba(0,0,0,.2)',
                                        transition: 'left var(--trans)',
                                    }} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Security */}
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <div className="stat-icon blue" style={{ width: 36, height: 36 }}><Shield size={18} /></div>
                        <div className="card-title">Security</div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Current Password</label>
                        <input type="password" className="form-input" placeholder="â€˘â€˘â€˘â€˘â€˘â€˘â€˘â€˘" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">New Password</label>
                        <input type="password" className="form-input" placeholder="â€˘â€˘â€˘â€˘â€˘â€˘â€˘â€˘" />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Confirm New Password</label>
                        <input type="password" className="form-input" placeholder="â€˘â€˘â€˘â€˘â€˘â€˘â€˘â€˘" />
                    </div>
                    <button className="btn btn-secondary btn-sm" onClick={() => showToast('Password updated (simulated).', 'info')}>
                        Update Password
                    </button>
                </div>

                {/* App Info */}
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                        <div className="stat-icon purple" style={{ width: 36, height: 36 }}><Shield size={18} /></div>
                        <div className="card-title">About This CRM</div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5 }}>
                        {[
                            ['Version', '1.0.0 MVP (demo)'],
                            ['Mode', 'Public Demo - No backend'],
                            ['Data', 'Mock data - Resets on refresh'],
                            ['Built With', 'React + Vite + Vanilla CSS'],
                            ['Designed For', 'Green Terra Disposal Inc.'],
                        ].map(([label, val]) => (
                            <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
                                <span style={{ fontWeight: 600 }}>{val}</span>
                            </div>
                        ))}
                    </div>

                    <div style={{ marginTop: 16, borderTop: '1px solid var(--border)', paddingTop: 14, fontSize: 12.5, color: 'var(--text-muted)' }}>
                        Green Terra Disposal - Locally owned, environmentally responsible dumpster rental - Bucks, Montgomery, Chester &amp; Lehigh Counties, PA
                    </div>
                </div>
            </div>
        </div>
    );
}
