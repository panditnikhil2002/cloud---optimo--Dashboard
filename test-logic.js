// Run with node test-logic.js
import { calculatePLEntitlement, calculateLeaveDays, processLeaveDeduction } from './utils/leaveUtils.js';

const assert = (condition, message) => {
    if (!condition) {
        console.error(`❌ FAILED: ${message}`);
    } else {
        console.log(`✅ PASSED: ${message}`);
    }
};

console.log('--- Testing calculatePLEntitlement ---');
// Join 1st Jan -> 18
assert(calculatePLEntitlement('2025-01-01') === 18, 'Join Jan 1st: 18 days');
// Join 1st Feb -> 16.5
assert(calculatePLEntitlement('2025-02-01') === 16.5, 'Join Feb 1st: 16.5 days');
// Join 15th Feb -> 15 (Starts March: 10 months * 1.5)
assert(calculatePLEntitlement('2025-02-15') === 15, 'Join Feb 15th: 15 days');
// Join 1st Dec -> 1.5
assert(calculatePLEntitlement('2025-12-01') === 1.5, 'Join Dec 1st: 1.5 days');

console.log('\n--- Testing calculateLeaveDays (Sandwich Rule) ---');
// Friday to Monday (Fri, Sat, Sun, Mon)
assert(calculateLeaveDays('2025-02-07', '2025-02-10') === 4, 'Friday to Monday: 4 days');
// Wednesday to Thursday
assert(calculateLeaveDays('2025-02-05', '2025-02-06') === 2, 'Wed to Thu: 2 days');

console.log('\n--- Testing processLeaveDeduction (Fallback PL -> SL -> LOP) ---');
// Case 1: Deduct 10 from PL=5, SL=7
const res1 = processLeaveDeduction(10, { pl: 5, sl: 7 });
assert(res1.plDeducted === 5 && res1.slDeducted === 5 && res1.lop === 0, 'PL=5, SL=7, Req=10 -> PL-5, SL-5, LOP-0');

// Case 2: Deduct 15 from PL=5, SL=7
const res2 = processLeaveDeduction(15, { pl: 5, sl: 7 });
assert(res2.plDeducted === 5 && res2.slDeducted === 7 && res2.lop === 3, 'PL=5, SL=7, Req=15 -> PL-5, SL-7, LOP-3');

// Case 3: Only PL
const res3 = processLeaveDeduction(3, { pl: 10, sl: 5 });
assert(res3.plDeducted === 3 && res3.slDeducted === 0 && res3.lop === 0, 'PL=10, SL=5, Req=3 -> PL-3, SL-0, LOP-0');
