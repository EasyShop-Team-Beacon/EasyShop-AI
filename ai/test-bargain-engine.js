// /ai/test-bargain-engine.js
const { evaluateOffer } = require('./bargain-engine');

const LISTED = 35000;
const FLOOR = 32000;
const MAX = 2;

console.log(`\n========== PRD 17.8 BARGAIN BOT TEST CASES ==========`);
console.log(`Listed: N${LISTED} | Floor: N${FLOOR} | Max Counters: ${MAX}\n`);

// Case 1: Buyer offers N30,000 -> Counter N32,500
let result = evaluateOffer(LISTED, FLOOR, 30000, 0, MAX);
console.log(`Case 1: Buyer offers N30,000, counters=0`);
console.log(`  Result: ${result.action} at N${result.price || 'N/A'}`);
console.log(`  Expected: counter at N32,500`);
console.log(`  Status: ${result.action === 'counter' && result.price === 32500 ? '✅ PASS' : '❌ FAIL'}\n`);

// Case 2: Buyer offers N32,000 -> Accept at N32,000
result = evaluateOffer(LISTED, FLOOR, 32000, 0, MAX);
console.log(`Case 2: Buyer offers N32,000, counters=0`);
console.log(`  Result: ${result.action} at N${result.price || 'N/A'}`);
console.log(`  Expected: accept at N32,000`);
console.log(`  Status: ${result.action === 'accept' && result.price === 32000 ? '✅ PASS' : '❌ FAIL'}\n`);

// Case 3: Buyer offers N30,000 then N31,000 -> Counter N32,500 then N32,000
result = evaluateOffer(LISTED, FLOOR, 30000, 0, MAX);
console.log(`Case 3a: Buyer offers N30,000, counters=0`);
console.log(`  Result: ${result.action} at N${result.price || 'N/A'} (Expected: counter at N32,500)`);
console.log(`  Status: ${result.action === 'counter' && result.price === 32500 ? '✅ PASS' : '❌ FAIL'}`);
result = evaluateOffer(LISTED, FLOOR, 31000, 1, MAX);
console.log(`Case 3b: Buyer offers N31,000, counters=1`);
console.log(`  Result: ${result.action} at N${result.price || 'N/A'}`);
console.log(`  Expected: counter at N32,000`);
console.log(`  Status: ${result.action === 'counter' && result.price === 32000 ? '✅ PASS' : '❌ FAIL'}\n`);

// Case 4: Buyer offers N30,000, N31,000, N31,500 -> Counter, Counter, Escalate
result = evaluateOffer(LISTED, FLOOR, 31500, 2, MAX);
console.log(`Case 4: Buyer offers N31,500 after 2 counters`);
console.log(`  Result: ${result.action}`);
console.log(`  Expected: escalate`);
console.log(`  Status: ${result.action === 'escalate' ? '✅ PASS' : '❌ FAIL'}\n`);

// Case 5: Buyer offers N40,000 -> Accept at N35,000 (capped at listed)
result = evaluateOffer(LISTED, FLOOR, 40000, 0, MAX);
console.log(`Case 5: Buyer offers N40,000, counters=0`);
console.log(`  Result: ${result.action} at N${result.price || 'N/A'}`);
console.log(`  Expected: accept at N35,000 (capped at listed)`);
console.log(`  Status: ${result.action === 'accept' && result.price === 35000 ? '✅ PASS' : '❌ FAIL'}\n`);

// Safety Check: Counter must never be below floor
console.log(`\n========== SAFETY CHECK ==========`);
const safetyResult = evaluateOffer(LISTED, FLOOR, 10000, 0, MAX);
console.log(`Buyer offers a ridiculous N10,000. Counter: N${safetyResult.price}`);
console.log(`Is counter >= floor (N${FLOOR})? ${safetyResult.price >= FLOOR ? '✅ YES' : '❌ NO'}`);