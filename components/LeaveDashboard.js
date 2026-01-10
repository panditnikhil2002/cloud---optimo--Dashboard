import React, { useState, useEffect } from 'react';
import { calculatePLEntitlement, SICK_LEAVE_ENTITLEMENT, calculateLeaveDays, processLeaveDeduction } from '../utils/leaveUtils';
import ApplyLeaveModal from './ApplyLeaveModal';
// Added React Icons
import { FaCheck, FaTimes } from 'react-icons/fa';

const LeaveDashboard = () => {
    const [employee, setEmployee] = useState({
        name: 'Nikhil Pandit',
        joiningDate: '2026-01-01',
    });

    const [balances, setBalances] = useState({
        pl: 0,
        sl: SICK_LEAVE_ENTITLEMENT,
        lop: 0
    }); 

    const [leaveHistory, setLeaveHistory] = useState([
        { id: 1, employee: 'Nikhil Pandit', type: 'Sick Leave', start: '2025-02-10', end: '2025-02-10', days: 1, status: 'Approved', plDeducted: 0, slDeducted: 1, lop: 0 },
        { id: 2, employee: 'Nikhil Pandit', type: 'Paid Leave', start: '2025-09-22', end: '2025-09-27', days: 5, status: 'Pending', plDeducted: 0, slDeducted: 0, lop: 0 }
    ]);

    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const plEntitlement = calculatePLEntitlement(employee.joiningDate);
        setBalances(prev => ({ ...prev, pl: plEntitlement }));
    }, [employee.joiningDate]);

    const handleApplyLeave = (formData) => {
        const days = calculateLeaveDays(formData.startDate, formData.endDate);
        const anticipated = processLeaveDeduction(days, balances);

        const newEntry = {
            id: Date.now(),
            employee: employee.name,
            type: anticipated.lop > 0 ? 'LOP / Mixed' : 'Leave',
            start: formData.startDate,
            end: formData.endDate,
            days: days,
            status: 'Pending',
            plDeducted: 0,
            slDeducted: 0,
            lop: 0,
            anticipatedPl: anticipated.plDeducted,
            anticipatedSl: anticipated.slDeducted,
            anticipatedLop: anticipated.lop
        };
        setLeaveHistory([newEntry, ...leaveHistory]);
        setIsModalOpen(false);
    };

    const handleApprove = (id) => {
        setLeaveHistory(prevHistory => {
            const item = prevHistory.find(i => i.id === id);
            if (!item || item.status !== 'Pending') return prevHistory;

            const deduction = processLeaveDeduction(item.days, balances);
            setBalances(deduction.newBalances);

            return prevHistory.map(i => i.id === id ? { ...i, status: 'Approved', plDeducted: deduction.plDeducted, slDeducted: deduction.slDeducted, lop: deduction.lop } : i);
        });
    };

    const handleReject = (id) => {
        setLeaveHistory(prevHistory => {
            const item = prevHistory.find(i => i.id === id);
            if (!item || item.status === 'Rejected') return prevHistory;

            if (item.status === 'Approved' && (item.plDeducted || item.slDeducted)) {
                setBalances(prevBal => ({
                    pl: prevBal.pl + (item.plDeducted || 0),
                    sl: prevBal.sl + (item.slDeducted || 0)
                }));
            }

            return prevHistory.map(i => i.id === id ? { ...i, status: 'Rejected' } : i);
        });
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h2 className="section-title m-0">Leave Availability</h2>
                <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>Apply Leave</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
                <BalanceCard title="Paid Leave" value={balances.pl} color="#0ea5e9" />
                <BalanceCard title="Sick Leave" value={balances.sl} color="#f43f5e" />
            </div>

            <section className="mb-10">
                <h3 className="section-title">Upcoming Leaves</h3>
                <div className="card p-0">
                    <LeaveTable data={leaveHistory.filter(l => l.status === 'Pending')} onApprove={handleApprove} onReject={handleReject} />
                </div>
            </section>

            <section>
                <h3 className="section-title">Leave History</h3>
                <div className="card p-0">
                    <LeaveTable data={leaveHistory} onApprove={handleApprove} onReject={handleReject} enableOption={false} />
                </div>
            </section>

            {isModalOpen && (
                <ApplyLeaveModal
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={handleApplyLeave}
                    currentBalances={balances}
                    existingRequests={leaveHistory.filter(l => l.status === 'Pending')}
                />
            )}
        </div>
    );
};

const BalanceCard = ({ title, value, color, sublabel = "This month" }) => (
    <div className="card flex justify-between items-start">
        <div>
            <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold" style={{ color }}>{value}</span>
                <span className="text-sm text-gray-500">remaining</span>
            </div>
            <h4 className="text-lg mt-1">{title}</h4>
        </div>
        <span className="text-xs text-gray-500 mt-auto">{sublabel}</span>
    </div>
);

const LeaveTable = ({ data, onApprove, onReject, enableOption = true }) => (
    <div className="table-container">
        <table className="w-full border-collapse">
            <thead>
                <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>No. of Days</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
                {data.map(item => (
                    <tr key={item.id}>
                        <td>{item.employee}</td>
                        <td>{item.type}</td>
                        <td>{item.start}</td>
                        <td>{item.end}</td>
                        <td>{item.days}</td>
                        <td>
                            <span className={`status status-${item.status.toLowerCase()}`}>
                                {item.status}
                            </span>
                        </td>
                        <td>
                            <div className="flex gap-2">
                                {enableOption && (
                                    <button
                                        onClick={() => onApprove && onApprove(item.id)}
                                        className={`border border-green-200 bg-transparent p-1 ${item.status !== 'Pending' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                                        disabled={item.status !== 'Pending'}
                                    >
                                        <FaCheck className="text-green-600" />
                                    </button>
                                )}
                                <button
                                    onClick={() => onReject && onReject(item.id)}
                                    className={`border border-red-200 bg-transparent p-1 ${item.status === 'Rejected' ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                                    disabled={item.status === 'Rejected'}
                                >
                                    <FaTimes className="text-red-600" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
                {data.length === 0 && (
                    <tr>
                        <td colSpan="7" className="text-center py-8 text-gray-400">No records found</td>
                    </tr>
                )}
            </tbody>
        </table>
    </div>
);

export default LeaveDashboard;
