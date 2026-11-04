# EasyShop prompt style guide

This document defines the rules for every EasyShop prompt. The prompt scaffolds
remain non-production until their Day 3 implementation, evaluation, and review
gates pass.

## 1. Purpose

Every EasyShop prompt follows this guide. The AI Prompt Engineer owns the guide,
reviews proposed changes, and keeps prompt behaviour aligned with the PRD and
the approved golden sets.

## 2. Output format

Prompts return strict JSON only, with no prose, explanation, code fence, or
Markdown. Every intent starts from this schema template:

```text
{
  "intent": "<INTENT>",
  "confidence": <0.00-1.00>,
  "entities": { "<name>": "<value>" },
  "missing_fields": ["<field>"]
}
```

Day 3 must specialise and version this schema for each intent, then validate
every response before downstream use.

## 3. Language

Prompts support English, Nigerian Pidgin, and code-switching within one message
as required by PRD 17.5. They preserve the seller's language in user-facing
responses. The reviewed trigger list is maintained in
`../golden-set/pidgin-phrases.md`; prompt authors use these intent cues:

| Intent | Pidgin trigger examples |
| --- | --- |
| `LIST_PRODUCT` | `I wan list…`, `Put this one for my shop` |
| `RECORD_SALE` | `I don sell…`, `Customer buy…` |
| `RECORD_CREDIT_SALE` | `Give am on credit`, `E go pay next week` |
| `MARK_DEBT_PAID` | `X don pay`, `E don clear the debt` |
| `RECORD_SUPPLIER_PURCHASE` | `I buy stock from…`, `Supplier bring…` |
| `RECORD_EXPENSE` | `I pay… for delivery`, `Money comot for…` |
| `RECORD_COST_UPDATE` | `Update cost price`, `Cost don change` |
| `DAILY_REPORT` | `How market be?`, `Give me today report` |
| `STOCK_QUERY` | `Wetin remain?`, `How many I get?` |
| `DEBT_QUERY` | `Who still owe me?`, `Show me debt` |
| `CUSTOMER_QUERY` | `Find this customer`, `Show me X details` |
| `CUSTOMER_HISTORY` | `Wetin X don buy before?`, `Show X history` |
| `EDIT_PRODUCT` | `Update am`, `Change the price` |
| `ADD_STOCK` | `Add more stock`, `I receive ten more` |
| `HIDE_PRODUCT` | `Comot am from catalogue`, `Hide this product` |
| `SET_FLOOR_PRICE` | `Lowest price na…`, `No go below…` |
| `SET_TARGET_MARGIN` | `Make my margin…`, `Set target margin` |
| `SET_DELIVERY_FEE` | `Delivery fee for X na…`, `Set delivery money` |
| `MARK_DISPATCHED` | `Order don dispatch`, `Rider don carry am` |
| `PAUSE_REMINDER` | `Pause reminder`, `No remind am till…` |
| `SEND_FLYER` | `Send flyer give customers`, `Send promo` |
| `DASHBOARD_LINK` | `Send my dashboard link`, `Where my dashboard dey?` |
| `APPROVE_PRICE_CHANGE` | `Approve the new price`, `Price change correct` |
| `CONFIRM` | `Yes`, `Correct`, `Na so`, `Go ahead` |
| `DENY` | `No`, `No be so`, `No save am` |
| `CANCEL` | `Cancel am`, `Leave am` |
| `HELP` | `Abeg help me`, `Wetin I fit do?` |
| `UNKNOWN` | No recoverable action after clarification, for example `Do that thing`. |

## 4. Confirmation

Prompts never save or claim to save a record. They return a proposed
interpretation only. Read-back and explicit confirmation happen downstream for
every confidence level, as required by PRD 17.4.

## 5. Fallback

Prompts must not assume the model is always available. When the provider fails,
times out, returns invalid output, or exhausts its retry budget, the system uses
rule-based parsing and approved response templates under PRD 17.11. Each intent
file must declare the rule-based fields it can recover, the missing-field
question, and the approved failure template before production use.

## 6. Tone

Replies are direct, respectful, and short—under three sentences where possible.
They use the seller's language and avoid textbook wording, unnecessary jargon,
or long explanations.

## 7. Forbidden content

- Never invent a product, person, quantity, amount, date, or business record.
- Never reveal a floor price or cost price to a buyer.
- Never let a model choose, approve, or calculate a Bargain Bot price.
- Never present an unconfirmed interpretation as saved.
- Never include secrets, credentials, or unnecessary business data in prompts.

These restrictions implement PRD 11.6.9, 11.6.11, and 17.8.

## 8. Naming

Prompt filenames use `<intent>.prompt.md`. Day 3 implements only the scheduled
intent scaffolds, one reviewed intent per file.

## 9. Review gate

Every prompt is read aloud in English and Pidgin before commit.

Every Pidgin prompt and every Pidgin golden-set message is read aloud by a native speaker before it is committed.

The reviewer records their name or team role, date, files reviewed, required
corrections, prompt-test result, and approval reference beside each production
prompt. The AI Track native-speaker review of the phrase list and 24 Pidgin
golden-set messages was approved on 2026-10-22 (Africa/Lagos).
