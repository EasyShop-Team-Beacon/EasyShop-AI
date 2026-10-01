# EasyShop AI

AI foundations for EasyShop, Team Beacon's WhatsApp-first assistant for Nigerian
micro and small businesses.

Day 1 is limited to environment setup, configuration, documentation, evaluation
assets, and connectivity checks. Production prompts, intent classification, and
entity-extraction logic begin on Day 3.

## Repository layout

All AI-track work lives under [`ai/`](ai/). See [`ai/README.md`](ai/README.md)
for folder ownership and contribution rules.

## Security

- Keep credentials in the approved team secret store and expose them to local
  processes through environment variables.
- Never commit `.env` files, API keys, raw credentials, or credential-bearing
  logs and screenshots.
- Model identifiers must be defined only in `ai/config/models.js`.

## Current status

The Day 1 foundation is being established. Connection-test code and outputs are
owned by the assigned AI/ML engineer and should only be added after the central
configuration is reviewed.

## Local checks

Use Node.js 20 or newer:

```sh
npm test
npm run check
```
