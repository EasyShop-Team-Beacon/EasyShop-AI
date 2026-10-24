# PRD 17.10 report acceptance case

**Run:** 2026-10-24 (Africa/Lagos)
**AI-half result:** Pass
**Backend calculation verification:** Pending external confirmation

## Agreed-candidate test fixture

The test-only Backend fixture supplies sales N145,000 across four included transactions, cost of goods sold N100,000 from cost snapshots, profit after cost N45,000, low stock `heels (2)`, debt `Tunde N10,000 overdue`, and one pending price warning. Cancelled/refunded items are excluded. The day is 00:00–23:59 Africa/Lagos.

Seller input `How market be today?` produces `DAILY_REPORT` with `{}`. The AI computes no figure.

Expected English M16:

`Market report — 24 Oct 2026. Sales: N145,000 (4). Profit after cost: N45,000. Low stock: heels (2). Owing you: Tunde N10,000 overdue. Price review pending for shoes.`

Expected Pidgin M16:

`Market report — 24 Oct 2026. Sales: N145,000 (4). Profit after cost: N45,000. We tin dey finish: heels (2). Who owe you: Tunde N10,000 overdue. Price review pending for shoes.`

`npm run test:know-contracts` reproduces the classification and both rendered messages. Backend must confirm the input records, calculations, expense-line decision, and live endpoint output before the cross-track 100% KPI can pass.
