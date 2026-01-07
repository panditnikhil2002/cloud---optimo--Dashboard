import React, { useState } from 'react';
import { calculateLeaveDays, processLeaveDeduction } from '../utils/leaveUtils';

const ApplyLeaveModal = ({ onClose, onSubmit, currentBalances, existingRequests = [] }) => {
    const [formData, setFormData] = useState({
        startDate: '',
        endDate: '',
        reason: ''
    });

    const days = calculateLeaveDays(formData.startDate, formData.endDate);
    const deductionInfo = days > 0 ? processLeaveDeduction(days, currentBalances) : null;

    // Blackout range: 20 Dec 2026 to 31 Dec 2026 (inclusive)
    const blackoutStart = new Date('2026-12-20');
    const blackoutEnd = new Date('2026-12-31');

    const datesOverlap = (startStr, endStr, bStart, bEnd) => {
        if (!startStr || !endStr) return false;
        const s = new Date(startStr); s.setHours(0, 0, 0, 0);
        const e = new Date(endStr); e.setHours(0, 0, 0, 0);
        return !(e < bStart || s > bEnd);
    };

    const blackoutOverlap = datesOverlap(formData.startDate, formData.endDate, blackoutStart, blackoutEnd);
    const pendingOverlap = (existingRequests || []).some(req =>
        datesOverlap(formData.startDate, formData.endDate, new Date(req.start), new Date(req.end))
    );

    const handleSubmit = (e) => {
        e.preventDefault();
        if (days <= 0 || blackoutOverlap || pendingOverlap) return;
        onSubmit(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1000]">
            <div className="card w-[450px] relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 border-none bg-transparent text-xl cursor-pointer"
                >
                    ✕
                </button>
                <h2 className="mb-6 text-xl font-semibold">Apply For Leave</h2>

                <form onSubmit={handleSubmit}>
                    {/* Start Date */}
                    <div className="mb-5">
                        <label className="block mb-2 text-sm text-gray-500">Start Date</label>
                        <input
                            type="date"
                            required
                            className="w-full p-3 rounded-lg border border-gray-300"
                            value={formData.startDate}
                            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        />
                    </div>

                    {/* End Date */}
                    <div className="mb-6">
                        <label className="block mb-2 text-sm text-gray-500">End Date</label>
                        <input
                            type="date"
                            required
                            className="w-full p-3 rounded-lg border border-gray-300"
                            value={formData.endDate}
                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        />
                    </div>

                    {/* Reason */}
                    <div className="mb-6">
                        <label className="block mb-2 text-sm text-gray-500">Reason</label>
                        <input
                            type="text"
                            required
                            className="w-full p-3 rounded-lg border border-gray-300"
                            value={formData.reason}
                            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        />
                    </div>

                    {/* Validation messages */}
                    {blackoutOverlap && (
                        <p className="text-red-600 font-semibold mb-2">
                            Selected dates overlap blackout period (20 Dec 2026 - 31 Dec 2026). Leave cannot be requested for dates within this range.
                        </p>
                    )}
                    {pendingOverlap && (
                        <p className="text-red-600 font-semibold mb-2">
                            Leave already requested for selected date range.
                        </p>
                    )}

                    {/* Buttons */}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            className="btn flex-1 border border-gray-300"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className={`btn btn-primary flex-1 ${days <= 0 || blackoutOverlap || pendingOverlap ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                            disabled={days <= 0 || blackoutOverlap || pendingOverlap}
                        >
                            Submit Request
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ApplyLeaveModal;
