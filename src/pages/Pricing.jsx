import { useState } from 'react';
import { Save, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Pricing() {
    const { role, pricingConfig, savePricingConfig } = useApp();
    const [rates, setRates] = useState({ ...pricingConfig.baseRates });
    const [fees, setFees] = useState({ ...pricingConfig.fees });

    if (role !== 'admin') {
        return (
            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                <Lock size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
                <h2 style={{ fontSize: 18, marginBottom: 8 }}>Admin Access Only</h2>
                <p style={{ color: 'var(--text-muted)' }}>Switch to Admin role to access Pricing Config.</p>
            </div>
        );
    }

    function handleSave() {
        savePricingConfig({ ...pricingConfig, baseRates: rates, fees });
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Pricing Configuration</h1>
                    <p className="page-subtitle">Manage base rates and fee structure for quotes</p>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className="admin-only-badge"><Lock size={10} /> Admin Only</span>
                    <button className="btn btn-primary" onClick={handleSave}><Save size={15} /> Save Changes</button>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {/* Base Rates */}
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 4 }}>Base Rental Rates</div>
                    <div className="card-subtitle" style={{ marginBottom: 20 }}>7-day included base rental price per dumpster</div>
                    {[15, 20, 30].map(size => (
                        <div className="form-group" key={size}>
                            <label className="form-label">{size}-Yard Dumpster</label>
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, fontWeight: 700, color: 'var(--text-muted)' }}>$</span>
                                <input
                                    type="number"
                                    className="form-input"
                                    style={{ paddingLeft: 28 }}
                                    value={rates[size]}
                                    onChange={e => setRates({ ...rates, [size]: Number(e.target.value) })}
                                />
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                                {size === 15 && "16' × 8' × 4' - Small residential"}
                                {size === 20 && "22' × 8' × 4' - Medium residential/commercial"}
                                {size === 30 && "22' × 8' × 6' - Large commercial/demolition"}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Fees */}
                <div className="card">
                    <div className="card-title" style={{ marginBottom: 4 }}>Additional Fees</div>
                    <div className="card-subtitle" style={{ marginBottom: 20 }}>Fees applied on top of the base rental rate</div>

                    <div className="form-group">
                        <label className="form-label">Included Rental Days</label>
                        <input type="number" className="form-input" value={fees.includedDays}
                            onChange={e => setFees({ ...fees, includedDays: Number(e.target.value) })} />
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Number of days included in base rate before extra-day fee applies</div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Extra Day Rate (per day, per unit)</label>
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, fontWeight: 700, color: 'var(--text-muted)' }}>$</span>
                            <input type="number" className="form-input" style={{ paddingLeft: 28 }} value={fees.extraDayRate}
                                onChange={e => setFees({ ...fees, extraDayRate: Number(e.target.value) })} />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Distance Fee (per mile)</label>
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, fontWeight: 700, color: 'var(--text-muted)' }}>$</span>
                            <input type="number" step="0.01" className="form-input" style={{ paddingLeft: 28 }} value={fees.distanceRate}
                                onChange={e => setFees({ ...fees, distanceRate: Number(e.target.value) })} />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">PA Act-90 Disposal Fee (flat)</label>
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, fontWeight: 700, color: 'var(--text-muted)' }}>$</span>
                            <input type="number" className="form-input" style={{ paddingLeft: 28 }} value={fees.act90Fee}
                                onChange={e => setFees({ ...fees, act90Fee: Number(e.target.value) })} />
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Required by Pennsylvania Act-90 for all waste hauls</div>
                    </div>
                </div>
            </div>

            {/* Preview */}
            <div className="card" style={{ marginTop: 20 }}>
                <div className="card-title" style={{ marginBottom: 16 }}>Current Rate Preview</div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Dumpster Size</th>
                                <th>Base Rate (7 days)</th>
                                <th>Extra Days</th>
                                <th>Distance</th>
                                <th>Act-90</th>
                                <th>7-day Total (10 mi, no discount)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[15, 20, 30].map(s => {
                                const total = rates[s] + fees.act90Fee + (10 * fees.distanceRate);
                                return (
                                    <tr key={s}>
                                        <td style={{ fontWeight: 700 }}>{s}-Yard</td>
                                        <td>${rates[s]}</td>
                                        <td>${fees.extraDayRate}/day after {fees.includedDays}d</td>
                                        <td>${fees.distanceRate}/mi</td>
                                        <td>${fees.act90Fee}</td>
                                        <td style={{ fontWeight: 800, color: 'var(--primary)' }}>${total.toFixed(2)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
