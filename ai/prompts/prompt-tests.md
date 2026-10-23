# Day 4 prompt tests

**Run:** 2026-10-23T14:58:35.313Z

**Result:** 24/24 passed
**Sources:** provider 16; deterministic rules 8; provider-error fallback 0
**Provider tokens:** 13389

| Prompt | Test message | Expected JSON | Actual JSON | Source | Status |
| --- | --- | --- | --- | --- | --- |
| LIST_PRODUCT | I wan list black heels, 10 pairs, selling price 45k, cost price 30k. | `{"intent":"LIST_PRODUCT","entities":{"product_name":"black heels","selling_price_ngn":45000,"cost_price_ngn":30000,"quantity":10}}` | `{"intent":"LIST_PRODUCT","confidence":0.99,"entities":{"product_name":"black heels","selling_price_ngn":45000,"cost_price_ngn":30000,"quantity":10}}` | provider | Pass |
| LIST_PRODUCT | Abeg list blue slippers, 8 pairs, sell am 12k, cost na 7k. | `{"intent":"LIST_PRODUCT","entities":{"product_name":"blue slippers","selling_price_ngn":12000,"cost_price_ngn":7000,"quantity":8}}` | `{"intent":"LIST_PRODUCT","confidence":0.95,"entities":{"product_name":"blue slippers","selling_price_ngn":12000,"cost_price_ngn":7000,"quantity":8}}` | provider | Pass |
| LIST_PRODUCT | List yellow polo, ten pieces, selling forty-five thousand, cost thirty thousand. | `{"intent":"LIST_PRODUCT","entities":{"product_name":"yellow polo","selling_price_ngn":45000,"cost_price_ngn":30000,"quantity":10}}` | `{"intent":"LIST_PRODUCT","confidence":0.95,"entities":{"product_name":"yellow polo","selling_price_ngn":45000,"cost_price_ngn":30000,"quantity":10}}` | provider | Pass |
| LIST_PRODUCT | Designer heels, selling for 45k, cost 30k, I have 10 pairs. | `{"intent":"LIST_PRODUCT","entities":{"product_name":"Designer heels","selling_price_ngn":45000,"cost_price_ngn":30000,"quantity":10}}` | `{"intent":"LIST_PRODUCT","confidence":0.99,"entities":{"product_name":"Designer heels","selling_price_ngn":45000,"cost_price_ngn":30000,"quantity":10}}` | provider | Pass |
| EDIT_PRODUCT | Change the price of the heels to 50k. | `{"intent":"EDIT_PRODUCT","entities":{"product_name":"heels","field":"selling_price","new_value":50000}}` | `{"intent":"EDIT_PRODUCT","confidence":0.9,"entities":{"product_name":"heels","field":"selling_price","new_value":50000}}` | provider | Pass |
| EDIT_PRODUCT | Make the heels price 50k. | `{"intent":"EDIT_PRODUCT","entities":{"product_name":"heels","field":"selling_price","new_value":50000}}` | `{"intent":"EDIT_PRODUCT","confidence":0.9,"entities":{"product_name":"heels","field":"selling_price","new_value":50000}}` | provider | Pass |
| EDIT_PRODUCT | Rename small tote bag to Mini Tote. | `{"intent":"EDIT_PRODUCT","entities":{"product_name":"small tote bag","field":"name","new_value":"Mini Tote"}}` | `{"intent":"EDIT_PRODUCT","confidence":1,"entities":{"product_name":"small tote bag","field":"name","new_value":"Mini Tote"}}` | provider | Pass |
| EDIT_PRODUCT | Make red gown category be evening wear. | `{"intent":"EDIT_PRODUCT","entities":{"product_name":"red gown","field":"category","new_value":"evening wear"}}` | `{"intent":"EDIT_PRODUCT","confidence":0.95,"entities":{"product_name":"red gown","field":"category","new_value":"evening wear"}}` | provider | Pass |
| ADD_STOCK | Add 5 more heels. | `{"intent":"ADD_STOCK","entities":{"product_name":"heels","quantity":5}}` | `{"intent":"ADD_STOCK","confidence":0.9,"entities":{"product_name":"heels","quantity":5}}` | provider | Pass |
| ADD_STOCK | Put 5 heels join stock. | `{"intent":"ADD_STOCK","entities":{"product_name":"heels","quantity":5}}` | `{"intent":"ADD_STOCK","confidence":0.9,"entities":{"product_name":"heels","quantity":5}}` | provider | Pass |
| ADD_STOCK | I received ten more white shirts. | `{"intent":"ADD_STOCK","entities":{"product_name":"white shirts","quantity":10}}` | `{"intent":"ADD_STOCK","confidence":0.95,"entities":{"product_name":"white shirts","quantity":10}}` | provider | Pass |
| ADD_STOCK | Put ten white shirts join stock. | `{"intent":"ADD_STOCK","entities":{"product_name":"white shirts","quantity":10}}` | `{"intent":"ADD_STOCK","confidence":0.9,"entities":{"product_name":"white shirts","quantity":10}}` | provider | Pass |
| CONFIRM | Yes. | `{"intent":"CONFIRM","entities":{"confirmation":true}}` | `{"intent":"CONFIRM","confidence":0.96,"entities":{"confirmation":true}}` | rule-based-deterministic | Pass |
| CONFIRM | Na so. | `{"intent":"CONFIRM","entities":{"confirmation":true}}` | `{"intent":"CONFIRM","confidence":0.96,"entities":{"confirmation":true}}` | rule-based-deterministic | Pass |
| CONFIRM | Yes, update am. | `{"intent":"CONFIRM","entities":{"confirmation":true}}` | `{"intent":"CONFIRM","confidence":0.96,"entities":{"confirmation":true}}` | rule-based-deterministic | Pass |
| CONFIRM | E correct, go ahead. | `{"intent":"CONFIRM","entities":{"confirmation":true}}` | `{"intent":"CONFIRM","confidence":0.96,"entities":{"confirmation":true}}` | rule-based-deterministic | Pass |
| DENY | No. | `{"intent":"DENY","entities":{"confirmation":false}}` | `{"intent":"DENY","confidence":0.96,"entities":{"confirmation":false}}` | rule-based-deterministic | Pass |
| DENY | No be so. | `{"intent":"DENY","entities":{"confirmation":false}}` | `{"intent":"DENY","confidence":0.96,"entities":{"confirmation":false}}` | rule-based-deterministic | Pass |
| DENY | E no correct. | `{"intent":"DENY","entities":{"confirmation":false}}` | `{"intent":"DENY","confidence":0.96,"entities":{"confirmation":false}}` | rule-based-deterministic | Pass |
| DENY | Na lie, no save am. | `{"intent":"DENY","entities":{"confirmation":false}}` | `{"intent":"DENY","confidence":0.96,"entities":{"confirmation":false}}` | rule-based-deterministic | Pass |
| UNKNOWN | Do that thing. | `{"intent":"UNKNOWN","entities":{}}` | `{"intent":"UNKNOWN","confidence":0,"entities":{}}` | provider | Pass |
| UNKNOWN | The other one. | `{"intent":"UNKNOWN","entities":{}}` | `{"intent":"UNKNOWN","confidence":0,"entities":{}}` | provider | Pass |
| UNKNOWN | Blue sky yesterday. | `{"intent":"UNKNOWN","entities":{}}` | `{"intent":"UNKNOWN","confidence":0,"entities":{}}` | provider | Pass |
| UNKNOWN | Wetin be the one? | `{"intent":"UNKNOWN","entities":{}}` | `{"intent":"UNKNOWN","confidence":0.49,"entities":{}}` | provider | Pass |

Hard-fail review: outputs are parsed as JSON before use. Persistence remains downstream; numbers and prices are extracted from messages, never selected by the model. Any mismatch is fixed in prompt/runtime logic and added to the next regression run.

Day 4 hardening note: the runtime prompt now names all supported EDIT_PRODUCT fields, gives explicit Pidgin distinctions, and normalises provider field aliases. No prompt may emit prose, save records, reveal private prices, or invent values.

## Day 6 prompt tests

**Run:** 2026-10-23T16:09:30.809Z

**Result:** 23/23 passed

**Provider usage:** 13 calls; 8211 tokens

| Prompt | Message | Expected JSON | Actual JSON | Source | Result |
| --- | --- | --- | --- | --- | --- |
| BUYER_OFFER | I'll give you 30,000 | `{"type":"offer","amount_ngn":30000}` | `{"type":"offer","amount_ngn":30000}` | rule-based | Pass |
| BUYER_OFFER | Make e be 30k | `{"type":"offer","amount_ngn":30000}` | `{"type":"offer","amount_ngn":30000}` | rule-based | Pass |
| BUYER_OFFER | I go pay 32,500 for the bag | `{"type":"offer","amount_ngn":32500}` | `{"type":"offer","amount_ngn":32500}` | rule-based | Pass |
| BUYER_OFFER | Between 30 and 32k | `{"type":"offer","amount_ngn":30000}` | `{"type":"offer","amount_ngn":30000}` | rule-based | Pass |
| BUYER_OFFER | I'll pay 30k if you deliver | `{"type":"offer","amount_ngn":30000}` | `{"type":"offer","amount_ngn":30000}` | rule-based | Pass |
| BUYER_OFFER | 30k? Never | `{"type":"unknown"}` | `{"type":"unknown","reason":"no clear offer"}` | provider | Pass |
| BUYER_ACCEPT | I accept | `{"type":"accept"}` | `{"type":"accept"}` | rule-based | Pass |
| BUYER_ACCEPT | I gree | `{"type":"accept"}` | `{"type":"accept"}` | rule-based | Pass |
| BUYER_ACCEPT | Yes, I gree | `{"type":"accept"}` | `{"type":"accept"}` | rule-based | Pass |
| BUYER_ACCEPT | Sold | `{"type":"accept"}` | `{"type":"accept"}` | rule-based | Pass |
| BUYER_ACCEPT | No wahala | `{"type":"accept"}` | `{"type":"accept"}` | rule-based | Pass |
| BUYER_ACCEPT | Maybe | `{"type":"unknown"}` | `{"type":"unknown","reason":"ambiguous"}` | provider | Pass |
| BUYER_UNKNOWN | Do you deliver to Abuja? | `{"type":"unknown"}` | `{"type":"unknown","reason":"not an offer"}` | provider | Pass |
| BUYER_UNKNOWN | Reduce am small | `{"type":"unknown"}` | `{"type":"unknown","reason":"no numeric offer"}` | provider | Pass |
| BUYER_UNKNOWN | 30k or 32k | `{"type":"unknown"}` | `{"type":"unknown","reason":"ambiguous offer"}` | provider | Pass |
| BUYER_UNKNOWN | Is this still available? | `{"type":"unknown"}` | `{"type":"unknown","reason":"no offer or acceptance"}` | provider | Pass |
| BUYER_UNKNOWN | Hello seller | `{"type":"unknown"}` | `{"type":"unknown","reason":"no offer"}` | provider | Pass |
| BUYER_UNKNOWN | Maybe | `{"type":"unknown"}` | `{"type":"unknown","reason":"ambiguous"}` | provider | Pass |
| SET_FLOOR_PRICE | Lowest price for the heels na 32k | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"heels","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}}` | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"heels","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}}` | provider | Pass |
| SET_FLOOR_PRICE | For the bag, my last price na 30k. Only one counter | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"bag","floor_price_ngn":30000,"negotiation_enabled":true,"max_counter_offers":1}}` | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"bag","floor_price_ngn":30000,"negotiation_enabled":true,"max_counter_offers":1}}` | provider | Pass |
| SET_FLOOR_PRICE | No bargain for the heels | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"heels","floor_price_ngn":null,"negotiation_enabled":false,"max_counter_offers":2}}` | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"heels","floor_price_ngn":null,"negotiation_enabled":false,"max_counter_offers":2}}` | provider | Pass |
| SET_FLOOR_PRICE | My last price for the bag na thirty-two thousand | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"bag","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}}` | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"bag","floor_price_ngn":32000,"negotiation_enabled":true,"max_counter_offers":2}}` | provider | Pass |
| SET_FLOOR_PRICE | My last price for the bag na 30k. Three counters | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"bag","floor_price_ngn":30000,"negotiation_enabled":true,"max_counter_offers":3}}` | `{"intent":"SET_FLOOR_PRICE","entities":{"product_name":"bag","floor_price_ngn":30000,"negotiation_enabled":true,"max_counter_offers":3}}` | provider | Pass |

Fix note: Day 6 added range and conditional-offer handling, clear refusal/question handling, new acceptance forms, explicit `my last price` routing, and an allow-listing sanitizer. No provider output can add a floor, cost, counter, maximum-counter value, reply, or decided price.
