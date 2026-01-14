
// Blackout period during which leave cannot be requested
export const BLACKOUT_PERIOD = {
    start: '2026-12-20',
    end: '2026-12-31',
};

// Leave status values
export const LEAVE_STATUS = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
};

// Default employee data
export const EMPLOYEE_DEFAULTS = {
    NAME: 'Nikhil Pandit',
    JOINING_DATE: '2026-01-01',
};

// Leave entitlements
export const SICK_LEAVE_ENTITLEMENT = 7;

// Navigation items for sidebar
export const NAV_ITEMS = [
    { icon: '🏠', label: 'Home' },
    { icon: '👥', label: 'Employees' },
    { icon: '📅', label: 'Leave Management', active: true },
    { icon: '⚙️', label: 'Settings' },
    { icon: '📋', label: 'Task Board' },
    { icon: '📆', label: 'Calendar' },
    
];

// Theme colors
export const COLORS = {
    PL: '#0ea5e9',
    SL: '#f43f5e',
};
