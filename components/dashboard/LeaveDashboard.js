import React, { useState, useEffect } from 'react';
import { FaCheck, FaTimes } from 'react-icons/fa';
import { BLACKOUT_PERIOD, LEAVE_STATUS, EMPLOYEE_DEFAULTS, SICK_LEAVE_ENTITLEMENT, COLORS } from '../../constants';
import { calculatePLEntitlement, calculateLeaveDays, processLeaveDeduction } from '../../utils/leaveUtils';

// Helper: Check date overlap
const datesOverlap = (s1, e1, s2, e2) => {
    if (!s1 || !e1) return false;
    const a = new Date(s1), b = new Date(e1);
    return !(b < s2 || a > e2);
};

// Balance Card Component
const BalanceCard = ({ title, value, color }) => (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200 flex justify-between">
        <div>
            <span className="text-4xl font-bold" style={{ color }}>{value}</span>
            <span className="text-sm text-gray-500 ml-2">remaining</span>
            <h4 className="text-lg mt-1">{title}</h4>
        </div>
    </div>
);

// Leave Table Component
const LeaveTable = ({ data, onApprove, onReject, showActions = true }) => (
    <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                    {['Employee', 'Type', 'Start', 'End', 'Days', 'Status', 'Action'].map(h => <th key={h} className="px-4 py-3">{h}</th>)}
                </tr>
            </thead>
            <tbody>
                {data.map(r => (
                    <tr key={r.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-4">{r.employee}</td>
                        <td className="px-4 py-4">{r.type}</td>
                        <td className="px-4 py-4">{r.start}</td>
                        <td className="px-4 py-4">{r.end}</td>
                        <td className="px-4 py-4">{r.days}</td>
                        <td className="px-4 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${r.status === LEAVE_STATUS.PENDING ? 'bg-amber-100 text-amber-800' : r.status === LEAVE_STATUS.APPROVED ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>{r.status}</span>
                        </td>
                        <td className="px-4 py-4 flex gap-2">
                            {showActions && <button onClick={() => onApprove(r.id)} disabled={r.status !== LEAVE_STATUS.PENDING} className="border border-green-200 p-1 rounded hover:bg-green-50 disabled:opacity-50"><FaCheck className="text-green-600" /></button>}
                            <button onClick={() => onReject(r.id)} disabled={r.status === LEAVE_STATUS.REJECTED} className="border border-red-200 p-1 rounded hover:bg-red-50 disabled:opacity-50"><FaTimes className="text-red-600" /></button>
                        </td>
                    </tr>
                ))}
                {!data.length && <tr><td colSpan="7" className="text-center py-8 text-gray-400">No records found</td></tr>}
            </tbody>
        </table>
    </div>
);

// Apply Leave Modal Component
const ApplyModal = ({ onClose, onSubmit, pending }) => {
    const [form, setForm] = useState({ start: '', end: '', reason: '' });
    const days = calculateLeaveDays(form.start, form.end);
    const blackoutStart = new Date(BLACKOUT_PERIOD.start);
    const blackoutEnd = new Date(BLACKOUT_PERIOD.end);
    const blackout = datesOverlap(form.start, form.end, blackoutStart, blackoutEnd);
    const pendingConflict = pending.some(r => datesOverlap(form.start, form.end, new Date(r.start), new Date(r.end)));
    const disabled = days <= 0 || blackout || pendingConflict;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-8 w-[90%] max-w-md relative shadow-2xl">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">✕</button>
                <h2 className="text-xl font-bold mb-6">Apply For Leave</h2>
                <form onSubmit={e => { e.preventDefault(); !disabled && onSubmit(form); }}>
                    {[['Start Date', 'start', 'date'], ['End Date', 'end', 'date'], ['Reason', 'reason', 'text']].map(([label, key, type]) => (
                        <div key={key} className="mb-4">
                            <label className="block mb-2 text-sm font-medium text-gray-700">{label}</label>
                            <input type={type} required value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
                        </div>
                    ))}
                    {blackout && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded-lg">Blackout period: {BLACKOUT_PERIOD.start} - {BLACKOUT_PERIOD.end}</p>}
                    {pendingConflict && <p className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded-lg">Leave already requested for this period.</p>}
                    <div className="flex gap-3 mt-6">
                        <button type="button" onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50">Cancel</button>
                        <button type="submit" disabled={disabled} className={`flex-1 py-2.5 rounded-lg text-white ${disabled ? 'bg-indigo-300' : 'bg-indigo-500 hover:bg-indigo-600'}`}>Submit</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// Main Dashboard Component
const LeaveDashboard = () => {
    const [balances, setBalances] = useState({ pl: 0, sl: SICK_LEAVE_ENTITLEMENT });
    const [history, setHistory] = useState([
        { id: 1, employee: EMPLOYEE_DEFAULTS.NAME, type: 'Sick Leave', start: '2025-02-10', end: '2025-02-10', days: 1, status: LEAVE_STATUS.APPROVED },
        { id: 2, employee: EMPLOYEE_DEFAULTS.NAME, type: 'Paid Leave', start: '2025-09-22', end: '2025-09-27', days: 5, status: LEAVE_STATUS.PENDING }
    ]);
    const [modal, setModal] = useState(false);

    useEffect(() => setBalances(b => ({ ...b, pl: calculatePLEntitlement(EMPLOYEE_DEFAULTS.JOINING_DATE) })), []);

    const handleApply = (form) => {
        const days = calculateLeaveDays(form.start, form.end);
        setHistory([{ id: Date.now(), employee: EMPLOYEE_DEFAULTS.NAME, type: 'Leave', start: form.start, end: form.end, days, status: LEAVE_STATUS.PENDING }, ...history]);
        setModal(false);
    };

    const handleApprove = (id) => setHistory(h => h.map(r => r.id === id && r.status === LEAVE_STATUS.PENDING ? (() => { const d = processLeaveDeduction(r.days, balances); setBalances(d.newBalances); return { ...r, status: LEAVE_STATUS.APPROVED }; })() : r));
    const handleReject = (id) => setHistory(h => h.map(r => r.id === id ? { ...r, status: LEAVE_STATUS.REJECTED } : r));

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Leave Availability</h2>
                <button onClick={() => setModal(true)} className="px-5 py-2.5 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600">Apply Leave</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                <BalanceCard title="Paid Leave" value={balances.pl} color={COLORS.PL} />
                <BalanceCard title="Sick Leave" value={balances.sl} color={COLORS.SL} />
            </div>
            {['Upcoming Leaves', 'Leave History'].map((title, i) => (
                <section key={title} className="mb-10">
                    <h3 className="text-xl font-semibold mb-6">{title}</h3>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <LeaveTable data={i === 0 ? history.filter(r => r.status === LEAVE_STATUS.PENDING) : history} onApprove={handleApprove} onReject={handleReject} showActions={i === 0} />
                    </div>
                </section>
            ))}
            {modal && <ApplyModal onClose={() => setModal(false)} onSubmit={handleApply} pending={history.filter(r => r.status === LEAVE_STATUS.PENDING)} />}
        </div>
    );
};

export default LeaveDashboard;
