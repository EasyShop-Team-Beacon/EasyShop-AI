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
