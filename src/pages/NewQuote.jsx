import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowLeft, User, Building2, Plus, Calculator, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calcPrice, BASE_RATES, FEES, DISCOUNTS } from '../data/pricing';

const COUNTIES = ['Bucks County', 'Montgomery County', 'Chester County', 'Lehigh County'];
const WASTE_TYPES = [
    'Home renovation debris', 'Estate / attic cleanout', 'Roofing shingles and debris',
    'Basement or garage cleanout', 'Landscaping and yard waste', 'Construction debris',
    'Demolition debris', 'Office cleanout / relocation', 'Commercial tear-out', 'Other',
];

const SIZE_OPTIONS = [
    { size: 15, label: '15-Yard', dimensions: "16' x 8' x 4'", image: '/assets/dumpster-15.png' },
    { size: 20, label: '20-Yard', dimensions: "22' x 8' x 4'", image: '/assets/dumpster-20.png' },
    { size: 30, label: '30-Yard', dimensions: "22' x 8' x 6'", image: '/assets/dumpster-30.png' },
];

export default function NewQuote() {
    const { clients, quotes, addQuote, pricingConfig, showToast } = useApp();
    const rates = pricingConfig?.baseRates || BASE_RATES;
    const navigate = useNavigate();
    const [submitted, setSubmitted] = useState(null);

    // Form state
    const [clientType, setClientType] = useState('individual');
    const [clientId, setClientId] = useState('');
    const [newClientMode, setNewClientMode] = useState(false);
    const [newClientName, setNewClientName] = useState('');
    const [newClientPhone, setNewClientPhone] = useState('');
    const [newClientEmail, setNewClientEmail] = useState('');
    const [contactPerson, setContactPerson] = useState('');

    const [city, setCity] = useState('');
    const [county, setCounty] = useState('Bucks County');
    const [zipCode, setZipCode] = useState('');
    const [address, setAddress] = useState('');
    const [wasteType, setWasteType] = useState('Home renovation debris');
    const [notes, setNotes] = useState('');
    const [rentalStart, setRentalStart] = useState('');
    const [rentalEnd, setRentalEnd] = useState('');
    const [days, setDays] = useState(7);
    const [dumpsters, setDumpsters] = useState([{ size: 20, quantity: 1 }]);
    const [miles, setMiles] = useState(10);
    const [leadSource, setLeadSource] = useState('Facebook Ads');

    const filteredClients = clients.filter(c => c.type === clientType);
    const selectedClient = clients.find(c => c.id === clientId);

    function generateQuoteId() {
        const y = new Date().getFullYear();
        const n = Math.floor(Math.random() * 900 + 100);
        return `Q-${y}-${String(n).padStart(4, '0')}`;
    }

    // Auto-prefill client info
    useEffect(() => {
        if (selectedClient && !newClientMode) {
            setAddress(selectedClient.address || '');
            setCity(selectedClient.city || '');
            setCounty(selectedClient.county || 'Bucks County');
            setZipCode(selectedClient.zipCode || '');
        }
    }, [clientId, selectedClient, newClientMode]);

    // Auto-calculate days
    useEffect(() => {
        if (rentalStart && rentalEnd) {
            const start = new Date(rentalStart);
            const end = new Date(rentalEnd);
            const diffTime = end - start;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setDays(diffDays);
        }
    }, [rentalStart, rentalEnd]);

    // Total quantity across all rows
    const totalQuantity = dumpsters.reduce((sum, d) => d.size ? sum + Number(d.quantity) : sum, 0);

    // Aggregate Pricing (Base & Extra Days)
    const pricing = dumpsters.reduce((acc, item) => {
        if (!item.size) return acc;
        const itemPricing = calcPrice({
            size: Number(item.size),
            quantity: Number(item.quantity),
            days: Number(days),
            miles: Number(miles),
            clientType,
            overridePricing: pricingConfig,
        });

        return {
            baseRate: acc.baseRate + itemPricing.baseRate,
            extraDays: acc.extraDays + itemPricing.extraDays,
        };
    }, { baseRate: 0, extraDays: 0 });

    // Global Discounts Evaluation
    const configDiscounts = pricingConfig?.discounts || DISCOUNTS;
    const appliedDiscounts = [];
    let discountPctSum = 0;
    let discountAmtSum = 0;

    const applyDiscount = (d) => {
        if (!d || !d.enabled) return;
        const val = Number(d.value !== undefined ? d.value : (d.pct || 0)) || 0;
        if (d.type === 'amount') {
            discountAmtSum += val;
        } else {
            discountPctSum += val;
        }
        appliedDiscounts.push({ label: d.label, type: d.type || 'pct', value: val });
    };

    if (clientType === 'company') applyDiscount(configDiscounts.company);
    if (totalQuantity >= 2) applyDiscount(configDiscounts.multiDumpster);
    if (Number(days) > 30) applyDiscount(configDiscounts.longTerm);

    const hasQuotes = quotes.some(q => q.clientId === clientId);
    if (!newClientMode && clientId && hasQuotes) applyDiscount(configDiscounts.returnedClient);

    // Singleton Fees
    const singletonDistanceFee = parseFloat((miles * (pricingConfig?.fees?.distanceRate || 1.30)).toFixed(2));
    const singletonAct90Fee = pricingConfig?.fees?.act90Fee || 50;

    // Final Calculation
    const discountFromPct = (pricing.baseRate * discountPctSum) / 100;
    const finalDiscountAmt = discountFromPct + discountAmtSum;

    const finalPricing = {
        ...pricing,
        distanceFee: singletonDistanceFee,
        act90Fee: singletonAct90Fee,
        appliedDiscounts,
        totalDiscountPct: discountPctSum,
        discountAmt: finalDiscountAmt,
        total: (pricing.baseRate + pricing.extraDays + singletonDistanceFee + singletonAct90Fee) - finalDiscountAmt
    };

    function toggleSize(size) {
        const index = dumpsters.findIndex(d => d.size === size);
        if (index > -1) {
            // Already selected, remove it (if not the last one)
            if (dumpsters.length > 1) {
                setDumpsters(dumpsters.filter(d => d.size !== size));
            }
        } else {
            // Not selected, add it
            setDumpsters([...dumpsters, { size, quantity: 1 }]);
        }
    }

    function updateQuantity(size, qty) {
        setDumpsters(dumpsters.map(d => d.size === size ? { ...d, quantity: parseInt(qty) || 1 } : d));
    }

    function handleSubmit(e) {
        e.preventDefault();
        const clientName = newClientMode
            ? newClientName
            : (selectedClient?.name || '');

        if (!clientName) {
            showToast('Please select or add a client.', 'error');
            return;
        }

        if (dumpsters.length === 0 || dumpsters.some(d => !d.size)) {
            showToast('Please select at least one dumpster size.', 'error');
            return;
        }

        // Filter out any potential empty entries just in case
        const validItems = dumpsters.filter(d => d.size);

        const id = generateQuoteId();
        const quote = {
            id,
            clientId: clientId || 'NEW',
            clientName,
            clientType,
            contactPerson,
            status: 'pending',
            items: validItems, // Store all valid items
            rentalStart: rentalStart || new Date().toISOString().split('T')[0],
            rentalEnd: rentalEnd,
            estimatedDays: Number(days),
            miles: Number(miles),
            address,
            city,
            county,
            zipCode,
            wasteType,
            notes,
            leadSource,
            pricing: finalPricing,
            createdAt: new Date().toISOString().split('T')[0],
            createdBy: 'admin',
            history: [
                { date: new Date().toISOString().split('T')[0], action: 'Quote created', user: 'Admin' },
            ],
        };

        addQuote(quote);
        setSubmitted(quote);
        showToast(`Quote ${id} created successfully!`);
    }

    if (submitted) {
        return (
            <div>
                <div className="card confirmation-card">
                    <div className="confirmation-icon">
                        <CheckCircle size={40} />
                    </div>
                    <div className="confirmation-id">{submitted.id}</div>
                    <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Quote Created!</h2>
                    <p style={{ color: 'var(--text-muted)', marginBottom: 28 }}>
                        Quote for <strong>{submitted.clientName}</strong> has been saved as <strong>Pending</strong>.
                    </p>

                    <div style={{ textAlign: 'left', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 20, marginBottom: 24 }}>
                        <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 13 }}>QUOTE SUMMARY</div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', fontSize: 13.5 }}>
                            <div style={{ color: 'var(--text-muted)' }}>Client:</div><div style={{ fontWeight: 600 }}>{submitted.clientName}</div>
                            <div style={{ color: 'var(--text-muted)' }}>Dumpsters:</div><div style={{ fontWeight: 600 }}>{submitted.items.map(i => `${i.quantity} × ${i.size}-yd`).join(', ')}</div>
                            <div style={{ color: 'var(--text-muted)' }}>Duration:</div><div style={{ fontWeight: 600 }}>{submitted.estimatedDays} days</div>
                            <div style={{ color: 'var(--text-muted)' }}>Location:</div><div style={{ fontWeight: 600 }}>{submitted.city}, {submitted.zipCode}</div>
                            <div style={{ color: 'var(--text-muted)' }}>Start Date:</div><div style={{ fontWeight: 600 }}>{submitted.rentalStart}</div>
                        </div>
                        <hr className="section-divider" />
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontWeight: 700, fontSize: 15 }}>Total</div>
                            <div style={{ fontSize: 26, fontWeight: 800, color: 'var(--primary)' }}>${submitted.pricing.total.toLocaleString()}</div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                        <button className="btn btn-secondary" onClick={() => navigate('/quotes')}>
                            <ArrowLeft size={16} /> View All Quotes
                        </button>
                        <button className="btn btn-primary" onClick={() => navigate(`/quotes/${submitted.id}`)}>
                            View Quote Detail
                        </button>
                        <button className="btn btn-secondary" onClick={() => setSubmitted(null)}>
                            <Plus size={16} /> New Quote
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate('/quotes')} style={{ marginBottom: 6 }}>
                        <ArrowLeft size={14} /> Back to Quotes
                    </button>
                    <h1 className="page-title">New Quote</h1>
                    <p className="page-subtitle">Fill out rental details to generate a quote.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="quote-panels">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 16 }}>Client Information</div>

                            <div className="form-group">
                                <label className="form-label">Client Type</label>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    {['individual', 'company'].map(t => (
                                        <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>
                                            <input type="radio" name="clientType" value={t} checked={clientType === t} onChange={() => { setClientType(t); setClientId(''); setNewClientMode(false); }} />
                                            {t === 'individual' ? <><User size={14} /> Individual</> : <><Building2 size={14} /> Company</>}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Lead Source</label>
                                <select className="form-select" value={leadSource} onChange={e => setLeadSource(e.target.value)}>
                                    <option>Facebook Ads</option>
                                    <option>Google Ads</option>
                                    <option>Website leads</option>
                                    <option>Calls</option>
                                    <option>Emails</option>
                                    <option>Other</option>
                                </select>
                            </div>

                            {!newClientMode ? (
                                <>
                                    <div className="form-group">
                                        <label className="form-label">Select Client</label>
                                        <select className="form-select" value={clientId} onChange={e => setClientId(e.target.value)}>
                                            <option value="">- Choose a client -</option>
                                            {filteredClients.map(c => (
                                                <option key={c.id} value={c.id}>{c.name} ({c.city})</option>
                                            ))}
                                        </select>
                                    </div>
                                    {selectedClient && (
                                        <div style={{ background: 'var(--primary-light)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: 13, color: 'var(--primary-darker)', marginBottom: 12 }}>
                                            📫 {selectedClient.address}, {selectedClient.city}, {selectedClient.county} · {selectedClient.phone}
                                        </div>
                                    )}

                                    {selectedClient?.type === 'company' && selectedClient.contactPersons?.length > 0 && (
                                        <div className="form-group" style={{ marginTop: 16 }}>
                                            <label className="form-label">Contact Person</label>
                                            <select className="form-select" value={contactPerson} onChange={e => setContactPerson(e.target.value)}>
                                                <option value="">- Select Contact -</option>
                                                {selectedClient.contactPersons.map(p => (
                                                    <option key={p.name} value={p.name}>{p.name} ({p.title})</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNewClientMode(true)} style={{ marginTop: 10 }}>
                                        <Plus size={14} /> Add New Client
                                    </button>
                                </>
                            ) : (
                                <>
                                    <div style={{ background: 'var(--info-light)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: 13, color: 'var(--info)', marginBottom: 12 }}>
                                        Creating a new client record
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Full Name / Company Name *</label>
                                            <input className="form-input" value={newClientName} onChange={e => setNewClientName(e.target.value)} placeholder="John Smith" required />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Phone</label>
                                            <input className="form-input" value={newClientPhone} onChange={e => setNewClientPhone(e.target.value)} placeholder="215-555-0000" />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email</label>
                                        <input className="form-input" type="email" value={newClientEmail} onChange={e => setNewClientEmail(e.target.value)} placeholder="email@example.com" />
                                    </div>
                                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNewClientMode(false)}>
                                        â† Back to existing clients
                                    </button>
                                </>
                            )}
                        </div>

                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 16 }}>Service Location</div>
                            <div className="form-group">
                                <label className="form-label">Street Address</label>
                                <input className="form-input" value={address} onChange={e => setAddress(e.target.value)} placeholder="123 Main St" />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">City</label>
                                    <input className="form-input" value={city} onChange={e => setCity(e.target.value)} placeholder="Doylestown" required />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">County</label>
                                    <select className="form-select" value={county} onChange={e => setCounty(e.target.value)}>
                                        {COUNTIES.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Zip Code</label>
                                    <input className="form-input" value={zipCode} onChange={e => setZipCode(e.target.value)} placeholder="18901" />
                                </div>
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 16 }}>Rental Duration</div>
                            <div className="form-row" style={{ marginBottom: 0 }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Start Date</label>
                                    <input className="form-input" type="date" value={rentalStart} onChange={e => setRentalStart(e.target.value)} />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">End Date</label>
                                    <input className="form-input" type="date" value={rentalEnd} onChange={e => setRentalEnd(e.target.value)} />
                                </div>
                            </div>

                            {rentalStart && rentalEnd && (
                                <div style={{
                                    marginTop: 16,
                                    padding: '12px 16px',
                                    background: days > 0 ? 'var(--primary-light)' : 'var(--danger-light)',
                                    borderRadius: 'var(--radius)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 12,
                                    border: days > 0 ? '1px solid var(--primary-border)' : '1px solid var(--danger-border)'
                                }}>
                                    <div style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: '50%',
                                        background: days > 0 ? 'var(--primary)' : 'var(--danger)',
                                        color: '#fff',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}>
                                        <Calculator size={18} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: 13, fontWeight: 700, color: days > 0 ? 'var(--primary-darker)' : 'var(--danger-dark)' }}>
                                            {days > 0 ? `Rental Period: ${days} Day${days > 1 ? 's' : ''}` : 'Invalid Rental Dates'}
                                        </div>
                                        <div style={{ fontSize: 11.5, color: days > 0 ? 'var(--primary-dark)' : 'var(--danger-dark)', opacity: 0.8, marginTop: 2 }}>
                                            {days > 0
                                                ? `Estimated delivery on ${new Date(rentalStart).toLocaleDateString()} Â· Pickup on ${new Date(rentalEnd).toLocaleDateString()}`
                                                : 'Pickup date must be after the start date.'}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="card">
                            <div className="card-title" style={{ marginBottom: 16 }}>Dumpster Configuration</div>
                            <div className="form-group" style={{ marginBottom: 20 }}>
                                <label className="form-label">Select Dumpster Sizes</label>
                                <div className="size-picker">
                                    {SIZE_OPTIONS.map(opt => {
                                        const selected = dumpsters.find(d => d.size === opt.size);
                                        return (
                                            <div
                                                key={opt.size}
                                                className={`size-card ${selected ? 'active' : ''}`}
                                                onClick={() => toggleSize(opt.size)}
                                            >
                                                {selected && (
                                                    <div className="size-card-check">
                                                        <Check size={12} strokeWidth={4} />
                                                    </div>
                                                )}
                                                <img src={opt.image} alt={opt.label} className="size-card-img" />
                                                <div className="size-card-label">{opt.label}</div>
                                                <div className="size-card-dimens">{opt.dimensions}</div>
                                                <div className="size-card-price">${rates[opt.size]} base</div>

                                                {selected && (
                                                    <div className="size-card-qty" onClick={e => e.stopPropagation()}>
                                                        <label>Quantity</label>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            max="10"
                                                            value={selected.quantity}
                                                            onChange={e => updateQuantity(opt.size, e.target.value)}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <hr style={{ borderTop: '1px solid var(--border)', margin: '20px 0' }} />

                            <div className="form-group">
                                <label className="form-label">Waste Type</label>
                                <select className="form-select" value={wasteType} onChange={e => setWasteType(e.target.value)}>
                                    {WASTE_TYPES.map(w => <option key={w}>{w}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Notes / Special Instructions</label>
                                <textarea className="form-textarea" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Driveway placement, gate codes, access restrictions..." />
                            </div>
                        </div>
                    </div>

                    <div style={{ position: 'sticky', top: 'calc(var(--topbar-height) + 16px)' }}>
                        <div className="card">
                            <div className="card-header" style={{ marginBottom: 16 }}>
                                <div className="card-title">
                                    <Calculator size={16} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
                                    Price Breakdown
                                </div>
                                <div style={{ fontSize: 11, background: 'var(--primary-light)', padding: '3px 8px', borderRadius: 'var(--radius-full)', fontWeight: 600, color: 'var(--primary-dark)' }}>
                                    LIVE
                                </div>
                            </div>

                            <div className="price-summary">
                                <div className="price-row">
                                    <span className="price-label">Base Rate ({dumpsters.filter(d => d.size).map(d => `${d.quantity} × ${d.size}yd`).join(', ') || '0'})</span>
                                    <span className="price-val">${finalPricing.baseRate.toLocaleString()}</span>
                                </div>
                                <div className="price-row">
                                    <span className="price-label">Extra Days ({Math.max(0, Number(days) - 7)}d × $10)</span>
                                    <span className="price-val">${finalPricing.extraDays.toLocaleString()}</span>
                                </div>
                                <div className="price-row">
                                    <span className="price-label">Distance / Fuel Surcharge ({miles} mi)</span>
                                    <span className="price-val">${finalPricing.distanceFee.toLocaleString()}</span>
                                </div>
                                <div className="price-row">
                                    <span className="price-label">PA Act-90 Disposal Fee</span>
                                    <span className="price-val">${finalPricing.act90Fee}</span>
                                </div>

                                {finalPricing.appliedDiscounts.length > 0 && (
                                    <>
                                        <hr style={{ borderTop: '1px dashed var(--border)', margin: '4px 0' }} />
                                        {finalPricing.appliedDiscounts.map(d => {
                                            const discountVal = d.type === 'amount'
                                                ? d.value
                                                : (finalPricing.baseRate * (d.value || 0)) / 100;
                                            return (
                                                <div key={d.label} className="price-row">
                                                    <span className="price-label" style={{ color: 'var(--success)' }}>✓ {d.label}</span>
                                                    <span className="price-val price-discount">−${Number(discountVal).toFixed(2)}</span>
                                                </div>
                                            );
                                        })}
                                    </>
                                )}

                                <div className="price-total">
                                    <span className="price-total-label">TOTAL</span>
                                    <span className="price-total-val">${finalPricing.total.toLocaleString()}</span>
                                </div>
                            </div>

                            <div style={{ marginTop: 20, fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
                                <strong>Includes:</strong> 7 days base rental, wooden boards for driveway protection, PA Act-90 certified disposal.
                            </div>

                            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}>
                                <CheckCircle size={18} /> Submit Quote
                            </button>
                        </div>

                        <div style={{ marginTop: 12, padding: '12px 16px', background: 'var(--primary-light)', borderRadius: 'var(--radius)', fontSize: 12, color: 'var(--primary-darker)', lineHeight: 1.5 }}>
                            ♻️ Green Terra Disposal is a <strong>fully licensed PA Act-90 waste hauler</strong>. We recycle ~85% of all collected waste.
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
