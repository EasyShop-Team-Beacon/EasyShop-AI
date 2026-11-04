# Day 9 Tier 1 milestone plan

## Goal

Run LIST + SELL + KNOW live from start to finish. If Tier 1 is not perfect, pause Tier 2 and fix Tier 1.

## AI deliverables

- Run the full 166+ message golden set; target overall NLU above 90% and Pidgin above 80%.
- Recheck labelled voice transcription toward the PRD target above 85%; one sample is not sufficient evidence.
- Exercise LIST_PRODUCT, CONFIRM, DENY, EDIT_PRODUCT, ADD_STOCK, SET_FLOOR_PRICE, buyer offer/accept, RECORD_SALE, RECORD_EXPENSE, RECORD_COST_UPDATE, DAILY_REPORT, STOCK_QUERY, and APPROVE_PRICE_CHANGE against live Backend state.
- Test duplicate/race handling around confirmation and pending price suggestions.
- Confirm fallback still completes every AI-owned route during provider failure.
- Run one full-flow rehearsal with Backend and record actual endpoint responses and timing.

## Entry blockers

- Backend acknowledgement/live endpoint evidence for the KNOW contract.
- Decision on PRD 17.10 expense/after-expenses copy versus exact M16.
- Native-speaker approval for the new Day 7–8 Pidgin material.
