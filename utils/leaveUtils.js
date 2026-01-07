
export const calculatePLEntitlement = (joiningDate) => {
    const date = new Date(joiningDate);
    const day = date.getDate();
    const month = date.getMonth();

    let effectiveMonths = 12 - month;

    if (day !== 1) {
        effectiveMonths -= 1;
    }

    return Math.max(0, effectiveMonths * 1.5);
};


export const SICK_LEAVE_ENTITLEMENT = 7;

export const calculateLeaveDays = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    if (start > end) return 0;


    const diffTime = Math.abs(end - start);

    const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    return totalDays;
};

export const processLeaveDeduction = (requestedDays, balances) => {
    let remainingRequest = requestedDays;
    let plDeducted = 0;
    let slDeducted = 0;
    let lop = 0;

    if (remainingRequest > 0) {
        plDeducted = Math.min(remainingRequest, balances.pl);
        remainingRequest -= plDeducted;
    }
    if (remainingRequest > 0) {
        slDeducted = Math.min(remainingRequest, balances.sl);
        remainingRequest -= slDeducted;
    }

    if (remainingRequest > 0) {
        lop = remainingRequest;
    }

    return {
        plDeducted,
        slDeducted,
        lop,    
        newBalances: {
            pl: balances.pl - plDeducted,
            sl: balances.sl - slDeducted
        }
    };
}; 

export const restoreLeaveBalances = (balances, pl = 0, sl = 0) => {
    return {
        pl: balances.pl + (pl || 0),
        sl: balances.sl + (sl || 0)
    };
};
