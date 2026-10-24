'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { FulfilmentFlow } = require('./fulfilment-flow');

test('MARK_DISPATCHED mutates only after explicit confirmation', async () => {
  const calls = [];
  const flow = new FulfilmentFlow({ ordersApi: { markDispatched: async (id) => { calls.push(id); return { id, status: 'Dispatched' }; } } });
  const proposal = flow.proposeDispatch('seller', { order_id: '1043' }, 'English');
  assert.match(proposal.message, /order #1043.*Correct/i);
  assert.equal(calls.length, 0);
  const confirmed = await flow.confirm('seller', 'CONFIRM');
  assert.equal(confirmed.saved, true);
  assert.deepEqual(calls, ['1043']);
});

test('DENY, expiry and missing adapter never mutate an order', async () => {
  let now = 1;
  let calls = 0;
  const flow = new FulfilmentFlow({ ordersApi: { markDispatched: async () => { calls += 1; } }, now: () => now });
  flow.proposeDispatch('deny', { order_id: '1043' }, 'Nigerian Pidgin');
  const denied = await flow.confirm('deny', 'DENY');
  assert.equal(denied.saved, false);
  assert.equal(calls, 0);
  flow.proposeDispatch('expired', { order_id: '1044' });
  now += 30 * 60 * 1000 + 1;
  const expired = await flow.confirm('expired', 'CONFIRM');
  assert.match(expired.message, /expired/i);
  assert.equal(calls, 0);
  const unavailable = new FulfilmentFlow({ ordersApi: {} });
  unavailable.proposeDispatch('missing', { order_id: '1045' });
  const failed = await unavailable.confirm('missing', 'CONFIRM');
  assert.equal(failed.saved, false);
  assert.match(failed.message, /could not mark/i);
});
