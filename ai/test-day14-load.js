'use strict';

const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const { EasyShopAiService } = require('./lib/service');
const { fallbackClassify } = require('./lib/nlu');
const { interpretBuyerMessage } = require('./lib/buyer-interpreter');

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const percentile = (values, fraction) => [...values].sort((a, b) => a - b)[Math.ceil(values.length * fraction) - 1];

async function main() {
  const savedBySeller = new Map();
  const service = new EasyShopAiService({
    productsApi: {
      create: async (payload) => {
        await sleep(8);
        savedBySeller.set(payload.product_name, (savedBySeller.get(payload.product_name) ?? 0) + 1);
        return { id: payload.product_name, ...payload };
      },
      createFlyer: async () => ({ url: 'https://example.invalid/flyer.webp' }),
    },
    classify: async (text, input) => fallbackClassify(text, input.context),
  });

  const operations = [];
  for (let index = 1; index <= 10; index += 1) {
    const sellerId = `load-seller-${index}`;
    const product = `load item ${index}`;
    operations.push(async () => {
      const result = await service.handleText({ messageId: `${sellerId}-list`, sellerId, text: `List ${product}, 5 pieces, sell 10k, cost 6k`, context: { photoProvided: true } });
      assert.equal(result.nlu.intent, 'LIST_PRODUCT');
      assert.match(result.message.toLowerCase(), new RegExp(product));
    });
    operations.push(async () => {
      const result = await service.handleText({ messageId: `${sellerId}-yes`, sellerId, text: 'Yes' });
      assert.equal(result.saved, true);
    });
  }
  for (let index = 1; index <= 50; index += 1) {
    operations.push(async () => {
      const result = interpretBuyerMessage(index % 2 ? 'I can pay 30k' : 'Make e be 32k');
      assert.equal(result.type, 'offer');
      assert.ok([30000, 32000].includes(result.amount_ngn));
    });
  }

  const latencies = [];
  const started = [];
  for (const operation of operations) {
    started.push((async () => {
      const start = performance.now();
      await operation();
      latencies.push(performance.now() - start);
    })());
    await sleep(500); // two messages/requests per second
  }
  await Promise.all(started);

  assert.equal(savedBySeller.size, 10);
  assert.ok([...savedBySeller.values()].every((count) => count === 1));
  assert.equal(service.sellerQueues.size, 0);
  const p95 = percentile(latencies, 0.95);
  assert.ok(p95 < 5000, `text p95 ${p95.toFixed(1)}ms exceeds 5,000ms`);
  console.log(JSON.stringify({ sellers: 10, catalogViewerInterpretations: 50, operations: operations.length, ratePerSecond: 2, dropped: 0, crossTalk: 0, textP95Ms: Number(p95.toFixed(2)), result: 'PASS' }, null, 2));
}

if (require.main === module) main().catch((error) => { console.error(error); process.exitCode = 1; });
