import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Users, Trash2, TrendingUp, Clock, Plus, ArrowRight, CheckCircle, Calendar } from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Area, AreaChart, PieChart, Pie, Cell, Legend
} from 'recharts';
import { useApp } from '../context/AppContext';
import { MONTHLY_REVENUE } from '../data/quotes';

const STATUS_CFG = {
    pending: { cls: 'badge-warning', label: 'Pending' },
    confirmed: { cls: 'badge-info', label: 'Confirmed' },
    active: { cls: 'badge-success', label: 'Active' },
    completed: { cls: 'badge-muted', label: 'Completed' },
    cancelled: { cls: 'badge-danger', label: 'Cancelled' },
    draft: { cls: 'badge-muted', label: 'Draft' },
};

const REVENUE_DATA = {
    weekly: [
        { name: 'Mon', revenue: 650 },
        { name: 'Tue', revenue: 980 },
        { name: 'Wed', revenue: 720 },
        { name: 'Thu', revenue: 1450 },
        { name: 'Fri', revenue: 1100 },
        { name: 'Sat', revenue: 400 },
        { name: 'Sun', revenue: 300 },
    ],
    monthly: MONTHLY_REVENUE.map(d => ({ name: d.month, revenue: d.revenue })),
    yearly: [
        { name: 'Q1', revenue: 15400 },
        { name: 'Q2', revenue: 18200 },
        { name: 'Q3', revenue: 22100 },
        { name: 'Q4', revenue: 19800 },
    ],
    custom: [
        { name: 'Feb 01', revenue: 1200 },
        { name: 'Feb 05', revenue: 1800 },
        { name: 'Feb 10', revenue: 1400 },
        { name: 'Feb 15', revenue: 2100 },
        { name: 'Feb 19', revenue: 1600 },
    ]
};

const DUMPSTER_TYPE_DATA = [
    { name: '15-Yard', value: 45, color: '#6AB42E' },
    { name: '20-Yard', value: 82, color: '#3B82F6' },
    { name: '30-Yard', value: 38, color: '#F59E0B' },
];

const RENTAL_PERIOD_DATA = [
    { name: 'W1', avg: 12 },
    { name: 'W2', avg: 15 },
    { name: 'W3', avg: 14 },
    { name: 'W4', avg: 18 },
    { name: 'W5', avg: 16 },
];

const QUOTE_PROGRESSION_DATA = [
    { name: 'Sep', ind: 20, co: 22 },
    { name: 'Oct', ind: 28, co: 30 },
    { name: 'Nov', ind: 22, co: 26 },
    { name: 'Dec', ind: 15, co: 20 },
    { name: 'Jan', ind: 35, co: 37 },
    { name: 'Feb', ind: 30, co: 34 },
];

const TIMEFRAME_LABELS = {
    weekly: 'Last 7 Days',
    monthly: 'Last 6 Months',
    yearly: 'Last 12 Months',
    custom: 'Custom Range',
};

export default function Dashboard() {
    const { stats, quotes, role } = useApp();
    const navigate = useNavigate();
    const [timeframe, setTimeframe] = useState('monthly');
    const [dateRange, setDateRange] = useState({ start: '2025-02-01', end: '2025-02-19' });
    const recentQuotes = quotes.slice(0, 6);

    // Filter data based on timeframe
    const chartData = REVENUE_DATA[timeframe];
    const totalRevenue = chartData.reduce((a, b) => a + b.revenue, 0);

    const greeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <div>
            {/* Page Header */}
            <div className="page-header">
                <div>
                    <h1 className="page-title">{greeting()}, Theresea 👋</h1>
                    <p className="page-subtitle">Here's what's happening at Green Terra Disposal today.</p>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/quotes/new')}>
                    <Plus size={16} /> New Quote
                </button>
            </div>

            {/* Stat Cards */}
            <div className="stat-grid">
                <div className="stat-card">
                    <div className="stat-icon orange">
                        <Clock size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{stats.openQuotes}</div>
                        <div className="stat-label">Open Quotes</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon blue">
                        <FileText size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{stats.totalQuotes}</div>
                        <div className="stat-label">Total Quotes</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon purple">
                        <Users size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{stats.totalClients}</div>
                        <div className="stat-label">Clients</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">
                        <TrendingUp size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{stats.activeRentals}</div>
                        <div className="stat-label">Active Rentals</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon green">
                        <Trash2 size={22} />
                    </div>
                    <div>
                        <div className="stat-value">{stats.dumpstersAvailable}</div>
                        <div className="stat-label">Dumpsters Available</div>
                    </div>
                </div>
            </div>

            {/* Charts + Recent */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 24 }}>
                {/* Revenue Chart */}
                <div className="card" style={{ gridColumn: '1 / -1' }}>
                    <div className="card-header" style={{ marginBottom: 24 }}>
                        <div>
                            <div className="card-title">Revenue - {TIMEFRAME_LABELS[timeframe]}</div>
                            <div className="card-subtitle">Billing from completed & active quotes</div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                            {timeframe === 'custom' && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg)', padding: '4px 12px', borderRadius: 8 }}>
                                    <input
                                        type="date"
                                        className="form-input"
                                        style={{ border: 'none', background: 'transparent', padding: 0, fontSize: 12, width: 110 }}
                                        value={dateRange.start}
                                        onChange={e => setDateRange({ ...dateRange, start: e.target.value })}
                                    />
                                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>to</span>
                                    <input
                                        type="date"
                                        className="form-input"
                                        style={{ border: 'none', background: 'transparent', padding: 0, fontSize: 12, width: 110 }}
                                        value={dateRange.end}
                                        onChange={e => setDateRange({ ...dateRange, end: e.target.value })}
                                    />
                                </div>
                            )}
                            <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
                                {['weekly', 'monthly', 'yearly', 'custom'].map(tf => (
                                    <button
                                        key={tf}
                                        className={`tab-btn ${timeframe === tf ? 'active' : ''}`}
                                        style={{ padding: '6px 14px', fontSize: 12 }}
                                        onClick={() => setTimeframe(tf)}
                                    >
                                        {tf.charAt(0).toUpperCase() + tf.slice(1)}
                                    </button>
                                ))}
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>
                                    ${totalRevenue.toLocaleString()}
                                </div>
                                <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginTop: 4 }}>
                                    Total for period
                                </div>
                            </div>
                        </div>
                    </div>

                    <ResponsiveContainer width="100%" height={240}>
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 500 }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: 'var(--text-muted)', fontWeight: 500 }}
                                tickFormatter={(v) => `$${v >= 1000 ? (v / 1000) + 'k' : v}`}
                            />
                            <Tooltip
                                cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '4 4' }}
                                formatter={(v) => [`$${v.toLocaleString()}`, 'Revenue']}
                                contentStyle={{
                                    borderRadius: 12,
                                    border: 'none',
                                    boxShadow: 'var(--shadow-md)',
                                    fontSize: 13,
                                    padding: '10px 14px'
                                }}
                            />
                            <Area
                                type="monotone"
                                dataKey="revenue"
                                stroke="var(--primary)"
                                strokeWidth={3}
                                fill="url(#colorRev)"
                                dot={{ fill: 'var(--primary)', stroke: '#fff', strokeWidth: 2, r: 5 }}
                                activeDot={{ r: 7, strokeWidth: 0 }}
                                animationDuration={1000}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Widget 1: Dumpster Comparison (Pie) */}
                <div className="card">
                    <div className="card-title" style={{ fontSize: 14, marginBottom: 16 }}>Rentals by Type</div>
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie
                                data={DUMPSTER_TYPE_DATA}
                                innerRadius={45}
                                outerRadius={65}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {DUMPSTER_TYPE_DATA.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend iconType="circle" wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

                {/* Widget 2: Rental Period (Line) */}
                <div className="card">
                    <div className="card-title" style={{ fontSize: 14, marginBottom: 16 }}>Avg Rental Period (Days)</div>
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={RENTAL_PERIOD_DATA}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                            <Line type="monotone" dataKey="avg" stroke="#3B82F6" strokeWidth={3} dot={{ r: 3 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Widget 3: Client Type Progression (Area) */}
                <div className="card">
                    <div className="card-title" style={{ fontSize: 14, marginBottom: 16 }}>Client Type Progression</div>
                    <ResponsiveContainer width="100%" height={180}>
                        <AreaChart data={QUOTE_PROGRESSION_DATA}>
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                            <Area type="monotone" dataKey="ind" stackId="1" stroke="#6AB42E" fill="#6AB42E" fillOpacity={0.6} />
                            <Area type="monotone" dataKey="co" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.6} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent Quotes */}
            <div className="card">
                <div className="card-header">
                    <div>
                        <div className="card-title">Recent Quotes</div>
                        <div className="card-subtitle">Latest quote activity</div>
                    </div>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate('/quotes')}>
                        View All <ArrowRight size={14} />
                    </button>
                </div>

                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Quote ID</th>
                                <th>Client</th>
                                <th>Size</th>
                                <th>Days</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentQuotes.map(q => {
                                const cfg = STATUS_CFG[q.status] || STATUS_CFG.draft;
                                return (
                                    <tr key={q.id} onClick={() => navigate(`/quotes/${q.id}`)}>
                                        <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{q.id}</td>
                                        <td>{q.clientName}</td>
                                        <td>{q.items?.map(i => `${i.quantity} × ${i.size}-yd`).join(', ') || 'N/A'}</td>
                                        <td>{q.estimatedDays}d</td>
                                        <td style={{ fontWeight: 700 }}>${q.pricing.total.toLocaleString()}</td>
                                        <td><span className={`badge ${cfg.cls}`}><span className="badge-dot" />{cfg.label}</span></td>
                                        <td style={{ color: 'var(--text-muted)' }}>{q.createdAt}</td>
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
