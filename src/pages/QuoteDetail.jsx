import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';

const STATUS_CFG = {
    pending: { cls: 'badge-warning', label: 'Pending' },
    confirmed: { cls: 'badge-info', label: 'Confirmed' },
    active: { cls: 'badge-success', label: 'Active' },
    completed: { cls: 'badge-muted', label: 'Completed' },
    cancelled: { cls: 'badge-danger', label: 'Cancelled' },
    draft: { cls: 'badge-muted', label: 'Draft' },
};

const NEXT_STATUSES = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['active', 'cancelled'],
    active: ['completed'],
    completed: [],
    cancelled: [],
};

export default function QuoteDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { quotes, updateQuoteStatus, showToast } = useApp();

    const quote = quotes.find(q => q.id === id);
    if (!quote) return (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
            <p>Quote not found.</p>
            <button className="btn btn-secondary" onClick={() => navigate('/quotes')} style={{ marginTop: 16 }}>Back to Quotes</button>
        </div>
    );

    const cfg = STATUS_CFG[quote.status] || STATUS_CFG.draft;
    const nextStatuses = NEXT_STATUSES[quote.status] || [];

    function changeStatus(s) {
        updateQuoteStatus(quote.id, s);
        showToast(`Quote status updated to ${s}.`);
    }

    return (
        <div>
            {/* Header */}
            <div className="page-header">
                <div>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/quotes')} style={{ marginBottom: 6 }}>
                        <ArrowLeft size={14} /> Back to Quotes
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <h1 className="page-title">{quote.id}</h1>
                        <span className={`badge ${cfg.cls}`} style={{ fontSize: 13 }}><span className="badge-dot" />{cfg.label}</span>
                    </div>
                    <p className="page-subtitle">Created {quote.createdAt} · {quote.clientName}</p>
                </div>

                {/* Status Actions */}
                {nextStatuses.length > 0 && (
                    <div style={{ display: 'flex', gap: 10 }}>
                        {nextStatuses.map(s => (
                            <button
                                key={s}
                                className={`btn ${s === 'cancelled' ? 'btn-danger' : 'btn-primary'} btn-sm`}
                                onClick={() => changeStatus(s)}
                            >
                                {s === 'active' && <Truck size={14} />}
                                {s === 'completed' && <CheckCircle size={14} />}
                                {s === 'cancelled' && <XCircle size={14} />}
                                Mark {s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20, alignItems: 'start' }}>
                {/* Left */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {/* Rental Details */}
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 16 }}>Rental Details</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px', fontSize: 13.5 }}>
                            {[
                                ['Client', quote.clientName],
                                ...(quote.contactPerson ? [['Contact Person', quote.contactPerson]] : []),
                                ['Client Type', <span className={`badge ${quote.clientType === 'company' ? 'badge-primary' : 'badge-muted'}`}>{quote.clientType}</span>],
                                ['Items', quote.items.map(i => `${i.quantity} × ${i.size}-yd`).join(', ')],
                                ['Start Date', quote.rentalStart],
                                ['Duration', `${quote.estimatedDays} days`],
                                ['Location', `${quote.city}, ${quote.county}`],
                                ['Distance', `${quote.miles} miles`],
                                ['Waste Type', quote.wasteType],
                                ['Lead Source', quote.leadSource || 'N/A'],
                                ['Dumpster ID', quote.dumpsterId || <span style={{ color: 'var(--text-muted)' }}>Not assigned</span>],
                            ].map(([label, val]) => (
                                <div key={label}>
                                    <div style={{ color: 'var(--text-muted)', fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{label}</div>
                                    <div style={{ fontWeight: 600 }}>{val}</div>
                                </div>
                            ))}
                        </div>

                        {quote.notes && (
                            <>
                                <hr className="section-divider" />
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 600 }}>NOTES</div>
                                <div style={{ fontSize: 13.5 }}>{quote.notes}</div>
                            </>
                        )}
                    </div>

                    {/* History Timeline */}
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 16 }}>Activity Timeline</div>
                        <div className="timeline">
                            {quote.history.map((h, i) => (
                                <div key={i} className="timeline-item">
                                    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        <div className="timeline-dot" />
                                        {i < quote.history.length - 1 && <div className="timeline-line" />}
                                    </div>
                                    <div className="timeline-content">
                                        <div className="timeline-action">{h.action}</div>
                                        <div className="timeline-meta">{h.date} · {h.user}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Price Summary */}
                <div>
                    <div className="card">
                        <div className="card-title" style={{ marginBottom: 16 }}>Price Breakdown</div>
                        <div className="price-summary">
                            <div className="price-row">
                                <span className="price-label">Base Rate ({quote.items.map(i => `${i.quantity} × ${i.size}-yd`).join(', ')})</span>
                                <span className="price-val">${quote.pricing.baseRate.toLocaleString()}</span>
                            </div>
                            <div className="price-row">
                                <span className="price-label">Extra Days Fee</span>
                                <span className="price-val">${quote.pricing.extraDays.toLocaleString()}</span>
                            </div>
                            <div className="price-row">
                                <span className="price-label">Distance Fee ({quote.miles} mi)</span>
                                <span className="price-val">${quote.pricing.distanceFee.toFixed(2)}</span>
                            </div>
                            <div className="price-row">
                                <span className="price-label">PA Act-90 Disposal Fee</span>
                                <span className="price-val">${quote.pricing.act90Fee}</span>
                            </div>
                            {quote.pricing.appliedDiscounts?.length > 0 && (
                                <div style={{ borderTop: '1px dashed var(--border)', borderBottom: '1px dashed var(--border)', margin: '8px 0', padding: '8px 0' }}>
                                    {quote.pricing.appliedDiscounts.map(d => (
                                        <div key={d.label} className="price-row" style={{ marginBottom: 4 }}>
                                            <span className="price-label" style={{ color: 'var(--success)', fontSize: 12 }}>✓ {d.label} ({d.pct}%)</span>
                                            <span className="price-val price-discount" style={{ fontSize: 12 }}>−${((quote.pricing.baseRate * d.pct) / 100).toFixed(2)}</span>
                                        </div>
                                    ))}
                                    <div className="price-row" style={{ marginTop: 4, fontWeight: 700 }}>
                                        <span className="price-label" style={{ color: 'var(--success)' }}>Total Discount ({quote.pricing.totalDiscountPct || quote.pricing.discountPct}%)</span>
                                        <span className="price-val price-discount">−${(quote.pricing.discountAmt || 0).toFixed(2)}</span>
                                    </div>
                                </div>
                            )}
                            <div className="price-total">
                                <span className="price-total-label">TOTAL</span>
                                <span className="price-total-val">${quote.pricing.total.toLocaleString()}</span>
                            </div>
                        </div>

                        {quote.pricing.appliedDiscounts?.length > 0 && (
                            <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                {quote.pricing.appliedDiscounts.map(d => (
                                    <span key={d.label} className="badge badge-success" style={{ fontSize: 11 }}>✓ {d.label}</span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
