# English entity formats

This reference defines the Day 1 English parsing expectations from PRD 17.3.
Parsed values are proposed values only. EasyShop must read them back and receive
explicit confirmation before saving a record.

## Prices

| Spoken or typed form | Parsed value | Rule |
| --- | ---: | --- |
| `45k` | `45000` | Multiply the number before `k` by 1,000. |
| `₦45,000` | `45000` | Remove the Naira symbol and grouping comma. |
| `45,000 naira` | `45000` | Remove the currency word and grouping comma. |
| `forty-five thousand` | `45000` | Convert the English number words to an integer. |
| `45` in a listing context | `45000` | Interpret as ₦45,000, then read back ₦45,000 for confirmation. |

A bare `45` is expanded only when the active listing context clearly expects a
price. Outside that context, EasyShop asks what the number means. Zero,
negative, missing, or ambiguous prices are not accepted.

## Quantities

| Spoken or typed form | Parsed value | Unit handling |
| --- | ---: | --- |
| `10 pairs` | `10` | Preserve `pairs` as the unit. |
| `ten` | `10` | Convert the English number word to an integer. |
| `10` | `10` | Use the integer directly. |

When a unit is supplied, preserve it with the quantity. A missing, zero,
negative, fractional, or ambiguous stock quantity requires clarification.

## Due dates

All relative dates use the `Africa/Lagos` timezone.

| Phrase | Parsed date rule |
| --- | --- |
| `end of month` | The last calendar day of the current month. If today is already the last day, use today. |
| `next week` | Today plus 7 calendar days. |
| `on Friday` | The next Friday strictly after today. If today is Friday, use the Friday 7 days later. |
| `tomorrow` | Today plus 1 calendar day. |

If a credit sale has no due date, EasyShop asks the seller for one before the
confirmation read-back.

## Nigerian Pidgin patterns

These PRD 17.3 patterns are recognised alongside English and code-switched
messages. They identify a likely intent but do not bypass entity validation or
explicit confirmation.

| Pattern | Expected interpretation |
| --- | --- |
| `How market be?` | `DAILY_REPORT` |
| `I don sell…` | `RECORD_SALE` |
| `<customer> don pay` | `MARK_DEBT_PAID` |
| `Wetin remain?` | `STOCK_QUERY` |
| `Abeg` | Politeness marker; infer the intent from the rest of the message. |
| `lowest price na…` | `SET_FLOOR_PRICE` |
| `update am` | `EDIT_PRODUCT`; clarify the product or field when ambiguous. |
