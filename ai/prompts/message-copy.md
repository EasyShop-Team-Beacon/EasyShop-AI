# Day 3 message copy

| Code | English | Nigerian Pidgin |
| --- | --- | --- |
| M2 | `I heard: {name}, sell N{price}, cost N{cost}, stock {qty}. Correct? Reply Yes or No.` | `I hear: {name}, sell N{price}, cost N{cost}, stock {qty}. E correct? Reply Yes or No.` |
| M3 | `Done ☑ {name} is live: {catalog_url}` | `E don land ☑ {name} dey live: {catalog_url}` |
| M4 | `Want buyers to bargain? Tell me your lowest price for {name}, or say 'No bargain'.` | `You want make buyers bargain? Tell me the lowest price for {name}, or talk 'No bargain'.` |
| M5 | `☑ {name} — N{price}. Only {qty} available. Tap link to order: {catalog_url}` | `☑ {name} — N{price}. {qty} remain. Tap link make you order: {catalog_url}` |
| M17 | `I did not understand that. Please tell me what you would like to do.` | `I no understand that one. Abeg tell me wetin you want do.` |
| M18 | `I could not hear that clearly. Please send the voice note again or type your message.` | `I no hear that one well. Abeg send the voice note again or type am.` |

M2–M5 match the PRD copy supplied with the Day 3/4 tasks. The supplied task
sheet names M17 and M18 but does not include their verbatim PRD 10.8 wording;
those two lines require comparison with the source PRD before release.

## Day 5 M6–M10 copy QA

| Code | Recipient | English | Nigerian Pidgin |
| --- | --- | --- | --- |
| M6 | Buyer | `Best I can do is N{counter}. Do you want it?` | `I fit do N{counter}. You want am?` |
| M7 | Buyer | `Deal! N{price}. Complete your order here: {checkout_url}` | `Deal! N{price}. Finish your order here: {checkout_url}` |
| M8 | Buyer | `Let me check with the seller. They will reply you soon.` | `Make I check with the seller. Dem go reply you soon.` |
| M9 | Seller only | `{buyer} offered N{offer} for {product} (your lowest is N{floor}). Reply with a price or 'No'.` | `{buyer} offer N{offer} for {product} (your lowest na N{floor}). Reply with price or 'No'.` |
| M10 | Seller | `New order #{id}: {qty} × {product} at N{price}. Waiting for payment.` | `New order #{id}: {qty} × {product} for N{price}. We dey wait for payment.` |

These lines match the Day 5 task's PRD 10.8 copy exactly. Backend owns M6–M10. M9 may show the seller their own floor, but must never be routed to a buyer. The AI interpreter does not send any of these messages.
