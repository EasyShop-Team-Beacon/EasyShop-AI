# Nigerian Pidgin phrase reference

## Days 11–13 Tier 2 second-half phrases

- Credit sale: `owe me`, `e go pay`, `end of month`, `next week`, `on Friday`.
- Debt paid: `don pay`, `pay me finish`, `don settle`, `don clear`.
- Supplier purchase: `I buy ... from ... at ...`, `I still owe ...`.
- Customer ranking: `Who buy pass?`, `Who be my best buyers?`.
- Customer history: `Wetin Tunde buy?`, `Tunde don buy wetin?`.
- Pause reminder: `Make I no remind Tunde`, `Make Tunde reminder rest small`.

These additions passed the Days 11–13 native-speaker read-aloud gate on
2026-10-24 (Africa/Lagos).
This Day 1 reference supports golden-set labelling and later prompt design. It
does not replace entity validation, confidence handling, read-back, or explicit
confirmation.

## Intent triggers

| Intent | Example Nigerian Pidgin triggers |
| --- | --- |
| `LIST_PRODUCT` | `I wan list…`, `Put this one for my shop`, `Add new product` |
| `RECORD_SALE` | `I don sell…`, `Customer buy…`, `I sell two` |
| `RECORD_CREDIT_SALE` | `Give am on credit`, `E go pay next week`, `Write am for debt` |
| `MARK_DEBT_PAID` | `X don pay`, `E don clear the debt`, `Mark am paid` |
| `RECORD_SUPPLIER_PURCHASE` | `I buy stock from…`, `Supplier bring…`, `Record wetin I buy` |
| `RECORD_EXPENSE` | `I pay… for delivery`, `Record this expense`, `Money comot for…` |
| `RECORD_COST_UPDATE` | `Update cost price`, `Cost don change`, `Change wetin I buy am` |
| `DAILY_REPORT` | `How market be?`, `How today sales be?`, `Give me today report` |
| `STOCK_QUERY` | `Wetin remain?`, `How many I get?`, `Check stock` |
| `DEBT_QUERY` | `Who still owe me?`, `Show me debt`, `How much dem never pay?` |
| `CUSTOMER_QUERY` | `Find this customer`, `Show me X details`, `Check X for me` |
| `CUSTOMER_HISTORY` | `Wetin X don buy before?`, `Show X history`, `X dey buy which things?` |
| `EDIT_PRODUCT` | `Update am`, `Change the price`, `Rename this product` |
| `ADD_STOCK` | `Add more stock`, `I receive ten more`, `Increase am by five` |
| `HIDE_PRODUCT` | `Comot am from catalogue`, `Hide this product`, `No show am again` |
| `SET_FLOOR_PRICE` | `Lowest price na…`, `My last price na…`, `No go below…` |
| `SET_TARGET_MARGIN` | `Make my margin…`, `Set target margin`, `I want … percent profit` |
| `SET_DELIVERY_FEE` | `Delivery fee for X na…`, `Charge … for delivery`, `Set delivery money` |
| `MARK_DISPATCHED` | `Order don dispatch`, `Rider don carry am`, `Mark am sent` |
| `PAUSE_REMINDER` | `Pause reminder`, `No remind am till…`, `Hold the reminder` |
| `SEND_FLYER` | `Send flyer give customers`, `Share new-arrivals flyer`, `Send promo` |
| `DASHBOARD_LINK` | `Send my dashboard link`, `Give me dashboard`, `Where my dashboard dey?` |
| `APPROVE_PRICE_CHANGE` | `Approve the new price`, `Price change correct`, `Use that suggested price` |
| `CONFIRM` | `Yes`, `Correct`, `Na so`, `Go ahead` |
| `DENY` | `No`, `No be so`, `E no correct`, `No save am` |
| `CANCEL` | `Cancel am`, `Stop wetin I dey do`, `Leave am` |
| `HELP` | `Abeg help me`, `Wetin I fit do?`, `How I go use am?` |
| `UNKNOWN` | Unclear phrases with no recoverable action, such as `Do that thing` |

### Day 4 editor and confirmation examples

| Intent | Example |
| --- | --- |
| `EDIT_PRODUCT` | `Abeg change the cost price of the blue slippers to 8k.` |
| `EDIT_PRODUCT` | `Make red gown category be evening wear.` |
| `ADD_STOCK` | `Add 7 more Ankara bags.` |
| `ADD_STOCK` | `Put ten white shirts join stock.` |
| `DENY` | `Na lie, no save am.` |
| `CONFIRM` | `E correct, go ahead.` |

## Buyer phrases (bargain chat)

Native-speaker read-aloud approved on 2026-10-23 (Africa/Lagos).

| Meaning | Nigerian Pidgin / code-switched forms |
| --- | --- |
| Offer | `I go give you…`, `Make e be…`, `Na … I get`, `I fit do…` |
| Accept | `Yes`, `Na so`, `I gree`, `E go`, `Deal`, `Ok` |
| Ask for reduction / decline | `Reduce am small`, `Last price?`, `Abeg` |
| Code-switched offer | `I go pay 30k for the bag` |
| Buyer money | `30k`, `fifty thousand`, `32,500` |

The interpreter reports only `offer`, `accept`, or `unknown`. It never chooses
a price, returns a counter, or receives the seller's floor or cost price.

### Day 6 buyer hardening patterns

Native-speaker read-aloud approved on 2026-10-24 (Africa/Lagos).

| Edge case | Pattern |
| --- | --- |
| Range with chosen lower bound | `Between 30 and 32k, make we do 30k` |
| Conditional offer | `I go pay 30k if you deliver am` |
| Refusal | `30k? Never o` |
| Availability question | `This one still dey available?` |
| Clear acceptance | `No wahala`, `Ok, na so` |

## KNOW phrases (Days 7–8)

Native-speaker review: **Approved on 2026-10-24 (Africa/Lagos)**.

| Meaning | Nigerian Pidgin / code-switched forms |
| --- | --- |
| Sale | `I don sell…`, `I just sell…`, `I sell… give Tunde` |
| Expense | `I don spend…`, `I spend…`, `I pay… for packaging` |
| Cost update | `I buy these shoes again at…`, `Cost don increase to…`, `I restock… at… each` |
| Daily report | `How market be today?`, `Wetin dey happen today?`, `Show me today market report` |
| Stock query | `Wetin remain?`, `Do I still get…?`, `This stock matter nko?` |
| Approve pending price | `Yes, update am`, `Na so, update am`, `E correct` |

The six KNOW prompt files, `PG-KNOW-001` through `PG-KNOW-018`, and the new Pidgin seller copy were read aloud and approved on 2026-10-24. Two or more rows are code-switched; `PG-KNOW-012` is deliberately unclear; `PG-KNOW-017` is the low-confidence candidate.

## Dispatch and dispute phrases (Day 10)

Native-speaker review: **Approved on 2026-10-24 (Africa/Lagos)**.

| Meaning | Nigerian Pidgin / code-switched forms |
| --- | --- |
| Order dispatched | `I don dispatch #1043`, `Order 1044 don dispatch`, `Rider don carry order #1045` |
| Buyer did not receive order | `I never receive order #1047`, `Order no reach me` |
| Wrong or damaged item | `Order #1048 come damaged`, `Dem bring wrong item` |
| Refund request | `I want make una refund me for #1049`, `Abeg return my money` |
| Buyer refused delivery code | `Buyer no gree give delivery code for order #1050` |
| Buyer did not show | `Customer no come for order #1051` |

Dispatch extraction keeps only the stated order identifier. Dispute
classification returns only the report type, reason, reporter and stated order
identifier. AI does not decide a dispute, create a delivery code, or add any
financial information.

## Numbers and money

| Phrase | Interpretation |
| --- | --- |
| `two bags for 70k` | Quantity `2`; total amount `70000` Naira |
| `fifty thousand` | Amount `50000` Naira when the context expects money |
| `5k` | Amount `5000` Naira |
| `₦45,000` | Amount `45000` Naira |
| `ten packs` | Quantity `10`; preserve `packs` as the unit |
| `one` | Quantity `1` when the context expects a count |

`k` means thousand. Preserve whether a stated price is per item or a total.
Ask a clarifying question when the message contains several possible amounts or
when the context does not show whether a bare number is money or quantity.

## Politeness markers

- `Abeg` softens a request and does not change the intent.
- `Small small` asks for patience, moderation, or gradual action; use the rest
  of the message to determine the intent.
- `No wahala` signals agreement or reassurance but is `CONFIRM` only when a
  pending read-back exists.

### Day 3 code-switching examples

| Intent | Example |
| --- | --- |
| `LIST_PRODUCT` | `I wan list blue slippers, 8 pairs, sell am 12k, cost na 7k.` |
| `CONFIRM` | `Yes, update am.` |
| `DENY` | `No be so, no save am.` |
| `EDIT_PRODUCT` | `Make the heels price 50k.` |
| `ADD_STOCK` | `Put 5 heels join stock.` |

## Native-speaker review record

Before commit, the designated native Nigerian Pidgin speaker must read the
phrase list and every Pidgin message aloud. Record the reviewer, review date,
and any corrections in `../docs/pidgin-label-review.md`.

The AI Track native Pidgin speaker read the six Day 3 additions (`PG-025`
through `PG-030`) and all six Day 3 prompts aloud on 2026-10-23
(Africa/Lagos). The tone was confirmed as natural and approved.

The AI Track native Pidgin speaker read rows `PG-031` through `PG-036` aloud on
2026-10-23 (Africa/Lagos). Their tone was confirmed as natural and the Day 4
native-speaker review was approved.

The AI Track native Pidgin speaker read the Buyer phrases section, the Pidgin
examples in all four Day 5 prompt files, and rows `PG-BUY-001` through
`PG-BUY-012` aloud on 2026-10-23 (Africa/Lagos). The English and Pidgin tone
was confirmed as natural and the Day 5 native-speaker review was approved.

The AI Track native Pidgin speaker read the new examples in all four hardened
Day 6 prompts, the Day 6 buyer hardening phrase section, `EN-BUY-018`, and
`PG-BUY-013` through `PG-BUY-018` aloud on 2026-10-24 (Africa/Lagos). The
English and Pidgin tone was confirmed as natural and the Day 6 native-speaker
review was approved.

The AI Track native Pidgin speaker read the Pidgin/code-switched examples in
the six Days 7–8 KNOW prompts, the KNOW phrase section, `PG-KNOW-001` through
`PG-KNOW-018`, and the new Pidgin seller copy aloud on 2026-10-24
(Africa/Lagos). The English and Pidgin tone was confirmed as natural and the
Days 7–8 native-speaker review was approved. No corrections were requested.

The AI Track native Pidgin speaker read `PG-T2-001` through `PG-T2-011`,
the Day 10 dispatch/dispute phrase section, and the Pidgin examples in
`MARK_DISPATCHED.prompt.md` and `DISPUTE_REPORT.prompt.md` aloud on
2026-10-24 (Africa/Lagos). The English and Pidgin tone was confirmed as natural
and approved. No corrections were requested.
