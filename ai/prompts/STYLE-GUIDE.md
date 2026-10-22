# EasyShop prompt style guide

This document is the Day 1 framework for future prompt files. It does not
contain production prompts. Day 3 implementation details remain placeholders
until the relevant intent work begins.

## 1. Purpose

Every EasyShop prompt follows this guide. The AI Prompt Engineer owns the guide,
reviews proposed changes, and keeps prompt behaviour aligned with the PRD and
the approved golden sets.

## 2. Output format

Prompts return strict JSON only, with no prose, explanation, code fence, or
Markdown. Day 3 schema placeholder:

```text
{
  "intent": "<INTENT>",
  "confidence": <0.00-1.00>,
  "entities": { "<name>": "<value>" },
  "missing_fields": ["<field>"]
}
```

Day 3 must replace the placeholder with a versioned schema and validate every
response before downstream use.

## 3. Language

Prompts support English, Nigerian Pidgin, and code-switching within one message
as required by PRD 17.5. They preserve the seller's language in user-facing
responses. Day 3 placeholder: link the reviewed Pidgin trigger list from
`../golden-set/pidgin-phrases.md` and define language-detection examples.

## 4. Confirmation

Prompts never save or claim to save a record. They return a proposed
interpretation only. Read-back and explicit confirmation happen downstream for
every confidence level, as required by PRD 17.4.

## 5. Fallback

Prompts must not assume the model is always available. When the provider fails,
times out, returns invalid output, or exhausts its retry budget, the system uses
rule-based parsing and approved response templates under PRD 17.11. Day 3
placeholder: define intent-specific fallback inputs and outputs.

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

Prompt filenames use `<intent>.prompt.md`. Day 3 creates only the prompt files
for the intents scheduled for implementation.

## 9. Review gate

Every prompt is read aloud in English and Pidgin before commit.

Every Pidgin prompt and every Pidgin golden-set message is read aloud by a native speaker before it is committed.

The reviewer records their name or team role, date, files reviewed, and required
corrections. Day 3 placeholder: add the prompt test result and approval reference
beside each production prompt.
